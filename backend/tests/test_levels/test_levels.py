from main.models import Unlocked
import json

class TestLevels():
    def test_user_levels(self, client, db, user_and_token, auth_headers, levels):
        user, _ = user_and_token
        level1, level2 = levels

        # Arrange: only level 1 is unlocked, level 2 stays locked
        db.session.add(Unlocked(user_id=user.id, level_id=level1.id))
        db.session.commit()

        # Act
        response = client.get("/user-levels", headers=auth_headers)

        # Assert
        assert response.status_code == 200

        data = response.get_json()
        assert len(data) == 1

        returned = data[0]
        assert returned["id"] == level1.id
        assert returned["level_number"] == 1
        assert returned["layout"] == [[0, 1], [1, 0]]
        assert returned["num_rows"] == 2
        assert returned["num_cols"] == 2
        assert "unlocked_at" in returned

        # Level 2 is locked, so it must not appear
        assert all(item["level_number"] != 2 for item in data)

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
        assert 1 != 1

# cd backend
# pytest tests/test_levels
