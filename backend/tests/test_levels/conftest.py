# tests/test_levels/conftest.py   (put it next to test_registration/)
import pytest
from flask_jwt_extended import create_access_token

from main import create_app
from main.extensions import db as _db


class TestConfig:
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = "test-secret-key-that-is-at-least-32-bytes-long"


@pytest.fixture()
def app():
    application = create_app(TestConfig)
    with application.app_context():
        _db.create_all()
        yield application
        _db.session.remove()
        _db.drop_all()


@pytest.fixture()
def db(app):
    """The SQLAlchemy instance, with tables already created by `app`."""
    return _db


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def user_and_token(app, db):
    """Create a regular user and return (user, token)."""
    from main.models import User

    u = User(username="alice", password="hashed-pw")
    db.session.add(u)
    db.session.commit()

    # Identity is a string because the routes do int(get_jwt_identity())
    token = create_access_token(identity=str(u.id))
    return u, token


@pytest.fixture()
def auth_headers(user_and_token):
    _, token = user_and_token
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def levels(app, db):
    """Two levels, returned as (level1, level2)."""
    from main.models import Level

    l1 = Level(level_number=1, layout=[[0, 1], [1, 0]], num_rows=2, num_cols=2)
    l2 = Level(level_number=2, layout=[[1, 1], [0, 0]], num_rows=2, num_cols=2)
    db.session.add_all([l1, l2])
    db.session.commit()
    return l1, l2