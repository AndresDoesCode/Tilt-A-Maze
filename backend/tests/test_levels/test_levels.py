from main.models import Unlocked
from sqlalchemy import select, text
import json

class TestLevels():
    def test_get_level(self, client, levels):
        # Can we retrieve levels?
        level1, level2 = levels

        response = client.get("/level/9999")
        assert response.status_code == 404
        assert response.get_json() == {"error": "level not found"}

        response = client.get(f"/level/{level1.id}")
        assert response.get_json()["level_number"] == level1.level_number

        response = client.get(f"/level/{level2.id}")
        assert response.get_json()["level_number"] == level2.level_number

    def test_user_levels(self, client, db, user_and_token, auth_headers, levels):
        user, _ = user_and_token
        level1, level2 = levels

        # Arrange: only level 1 is unlocked, level 2 stays locked
        db.session.add(Unlocked(user_id=user.id, level_id=level1.id, level_number=level1.level_number))
        db.session.commit()

        # Act
        response = client.get("/user-levels", headers=auth_headers)

        # Assert
        assert response.status_code == 200

        data = response.get_json()
        assert len(data) == 1

        returned = data[0]
        assert returned["level_id"]     == level1.id
        assert returned["user_id"]      == user.id
        assert returned["level_number"] == level1.level_number
        assert "unlocked_at" in returned

        # Level 2 is locked, so it must not appear
        assert all(item["level_number"] != 2 for item in data)

    def test_unlock_level(self, client, db, user_and_token, auth_headers, levels):
        user, _ = user_and_token
        level1, level2 = levels

        # Test: User tries to unlock an unkown level
        response = client.post('/unlock_level/3', headers=auth_headers)
        print(response)
        assert response.status_code == 404

        # Test: User tries to unlock a level prematurely
        response = client.post('/unlock_level/2', headers=auth_headers)
        assert response.status_code == 403

        # Arrange: only level 1 is unlocked, level 2 stays locked
        db.session.add(Unlocked(user_id=user.id, level_id=level1.id, level_number=level1.level_number))
        db.session.commit()

        # Test: User attempts to unlock a previously unlocked level
        response = client.post('/unlock_level/1', headers=auth_headers)
        assert response.status_code == 409
        assert response.get_json()["error"] == "already unlocked"

        # Test: Succsessful level unlock
        response = client.post('/unlock_level/2', headers=auth_headers)
        assert response.status_code == 201
        assert response.get_json()["level_number"] == 2

        stmt = text("SELECT level_number FROM unlocked")
        data = db.session.scalars(stmt).all()
        assert len(data) == 2




    # <---------------------------------Glorius Level Creator--------------------------------->
    def test_level_creator(self):
        '''I need this to see the output of my levels'''
        from enum import IntFlag
        class Cell(IntFlag):
            N    = 1
            E    = 2
            S    = 4
            W    = 8
            BALL = 16
            BIT  = 32

        Maze = [[(Cell.BALL),  (Cell.S),  (Cell.E),    (Cell.W),   0],
                [0,            (Cell.N),   0,          0,          (Cell.S)],
                [(Cell.E),     (Cell.W),   (Cell.S),   0,          (Cell.N)],
                [0,            (Cell.S),   (Cell.N),   0,          (Cell.S)],
                [0,            (Cell.N),   (Cell.E),   (Cell.W),   (Cell.N | Cell.BIT)]
            ]
        Maze = [
            [Cell.E, Cell.W,              Cell.S,                                 0,                                  Cell.E,  Cell.W],
            [0,      0,                   Cell.N,                                 0,                                  Cell.S,  0],
            [Cell.E, Cell.W | Cell.E,     Cell.W | Cell.S | Cell.E | Cell.BALL,   Cell.W | Cell.S,                   Cell.N,  Cell.S],
            [Cell.S, 0,                   Cell.N | Cell.E,                        Cell.W | Cell.N | Cell.E | Cell.BIT, Cell.W,  Cell.N],
            [Cell.N, 0,                   0,                                      0,                                  0,       Cell.S],
            [0,      Cell.E,              Cell.W | Cell.E,                        Cell.W,                             0,       Cell.N],
        ]
        Maze = [
            [0,                 0,      Cell.S | Cell.E,    Cell.W,             0,                  Cell.S],
            [Cell.S,            0,      Cell.S | Cell.N,    0,                  0,                  Cell.N],
            [Cell.N,            0,      Cell.N,             0,                  Cell.E,             Cell.W | Cell.S | Cell.BIT],
            [Cell.BALL,         0,      Cell.E,             Cell.W | Cell.S,    0,                  Cell.N],
            [Cell.S | Cell.E,   Cell.W, 0,                  Cell.N,             0,                  0],
            [Cell.N,            Cell.E, Cell.W,             Cell.E,             Cell.W | Cell.E,    Cell.W]
        ]
        rows = ",\n  ".join(json.dumps(row) for row in Maze)
        print(f"[\n  {rows}\n]")
        assert 1 == 1

# cd backend
# pytest tests/test_levels
