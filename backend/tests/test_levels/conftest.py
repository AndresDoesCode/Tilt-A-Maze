import pytest
from flask_jwt_extended import create_access_token


@pytest.fixture()
def user_and_token(app, db):
    """Create a regular user and return (user, token)."""
    from main.models import User

    u = User(username="alice", password="hashed-pw")
    db.session.add(u)
    db.session.commit()

    token = create_access_token(identity=str(u.id))
    return u, token


@pytest.fixture()
def auth_headers(user_and_token):
    _, token = user_and_token
    return {"Authorization": f"Bearer {token}"}