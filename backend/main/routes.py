# main/routes.py
from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from enum import IntFlag
from sqlalchemy import select
from main.models import User, Level, Unlocked
from main.extensions import db, bcrypt
from sqlalchemy.exc import IntegrityError
import re


main_bp = Blueprint("main", __name__)

class Cell(IntFlag):
    N    = 1
    E    = 2
    S    = 4
    W    = 8
    BALL = 16
    BIT  = 32

temp_level_data = {
    "Level": 1,
    "Unlocked": True,
    "Maze": [[(Cell.BALL),  (Cell.S),  (Cell.E),    (Cell.W),   0],
             [0,            (Cell.N),   0,          0,          (Cell.S)],
             [(Cell.E),     (Cell.W),   (Cell.S),   0,          (Cell.N)],
             [0,            (Cell.S),   (Cell.N),   0,          (Cell.S)],
             [0,            (Cell.N),   (Cell.E),   (Cell.W),   (Cell.N | Cell.BIT)]
             ],
    "num_row": 5,
    "num_col": 5
}

@main_bp.route("/Test", methods=["GET"])
def hello():
    print("Hello!")
    return jsonify({"status": "received"})

# <------------------------------------------------Authentication------------------------------------------------>
@main_bp.route("/signup", methods=["POST"])
def register_user():
    # Retrieve the data
    incoming_data = request.get_json()

    # Extract user info
    username = incoming_data["username"]
    password = incoming_data["password"]

    # Check if the password is strong enough
    if not re.search(r'(?=.*\d)(?=.*[A-Z]).{8,}', password):
        return jsonify({"error": "Password must be 8+ characters with an uppercase letter and digit"}), 409

    # Hash password
    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    # Create user
    user = User (
        username=username,
        password=password_hash
    )
    try:
        db.session.add(user)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"DB error: {e}")
        return jsonify({"error": "Username already taken"}), 409

    # Grab the first level
    STARTING_LEVEL = 1

    stmt = db.select(Level.id).filter_by(level_number=STARTING_LEVEL)
    lv_id = db.session.execute(stmt).scalar_one_or_none()
    if lv_id is None:
        db.session.rollback()
        return jsonify({"error": "Starting level not configured"}), 500

    # Unlock First Level
    free_unlock = Unlocked (
        user_id=user.id,
        level_id=lv_id,
        level_number=STARTING_LEVEL
    )
    try:
        db.session.add(free_unlock)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"DB error: {e}")
        return jsonify({"error": "User did not properly unlock the default level"})

    return jsonify({"status": "received"}), 201

@main_bp.route("/login", methods=["POST"])
def login_user():
    # Retrieve the data
    incoming_data = request.get_json()

    # Extract user info
    username = incoming_data["username"]
    password = incoming_data["password"]

    # Search the db
    stmt = db.select(User).filter_by(username=username)         # Holds SQL code
    user = db.session.execute(stmt).scalar_one_or_none()        # Executes SQL code

    # Assert everything is correct
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({"error": "Invalid username or password"}), 401

    # Create the JWT — identity should be a unique, stable value (usually the user's id)
    access_token = create_access_token(identity=str(user.id))
    
    # Return JWT
    return jsonify(
        {
            "access_token": access_token,
            "user": {
                "username": user.username
            }
        }
    ), 200

@main_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    # retrieve logged in user
    user_id = int(get_jwt_identity())

    # db look up
    stmt = db.select(User).filter_by(id=user_id)
    user = db.session.execute(stmt).scalar_one_or_none()

    # Make sure the user was found
    if user is None:
        return jsonify({"error": "User not found"}), 401

    return jsonify(id=user.id, username=user.username)

# <------------------------------------------------Maze Select------------------------------------------------>
@main_bp.route("/user-levels", methods=["GET"])
@jwt_required()
def get_unlocked():
    '''Retrieve all the unlocked levels the user has'''
    # Get the user id
    u_id = int(get_jwt_identity())

    # Grab a list of the levels unlocked by the user
    # Returns all the levels the user unlocked
    stmt = (db.select(Unlocked)
            .filter_by(user_id=u_id)
            .order_by(Unlocked.level_number))
    
    unlckd_lvls = db.session.execute(stmt).scalars().all()

    return jsonify([u.to_dict() for u in unlckd_lvls])

@main_bp.route("/unlock_level/<int:l_num>", methods=["POST"])
@jwt_required()
def unlock_level(l_num):
    '''Unlock a level'''
    # Note: 
    # We are using level number as the primary factor deciding 
    # what level to Unlock. I believe that level id is a lot more
    # unpredictable and harder to find. Using Level number simplifies 
    # future logic

    # Get the user id
    u_id = int(get_jwt_identity())

    # Check if the level number actually exists
    stmt = db.select(Level).filter_by(level_number=l_num)
    lvl = db.session.execute(stmt).scalar_one_or_none()

    if lvl is None:
        return jsonify({"error": "level not found"}), 404

    # Check if previous level was unlocked
    if l_num > 1 and not db.session.scalar(
        db.select(Unlocked).filter_by(user_id=u_id, level_number=l_num - 1)
    ):
        return jsonify({"error": "previous level not unlocked"}), 403

    new_unlock = Unlocked(
        user_id = u_id,
        level_id = lvl.id,
        level_number=lvl.level_number
    )

    try:
        db.session.add(new_unlock)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "already unlocked"}), 409
    except Exception as e:
        db.session.rollback()
        print(f"DB error: {e}")
        return jsonify({"error": "Level failed to properly unlock"}), 500
    
    return jsonify(new_unlock.to_dict()), 201 

# <------------------------------------------------Level------------------------------------------------>
@main_bp.route("/level/<int:l_id>", methods=["GET"])
def get_level(l_id):
    # Get the level
    stmt = db.select(Level).filter_by(id=l_id)
    level = db.session.execute(stmt).scalar_one_or_none()

    if level:
        return jsonify(level.to_dict()), 200
    return jsonify({"error": "level not found"}), 404