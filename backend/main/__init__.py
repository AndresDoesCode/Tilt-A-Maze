# main/__init__.py
from flask import Flask
from flask_cors import CORS
from main.extensions import db, bcrypt

# Nessecary for creating authentication
from flask_jwt_extended import JWTManager

# Nessecary for using enviroment variables
import os
from dotenv import load_dotenv

def create_app(config_object=None):

    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    
    app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET_KEY")

    if config_object:
        app.config.from_object(config_object)
    else:
        app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://andresquesada@localhost:5432/the_maze_db'

    db.init_app(app)
    bcrypt.init_app(app)
    JWTManager(app)

    from main.routes import main_bp
    app.register_blueprint(main_bp)

    return app