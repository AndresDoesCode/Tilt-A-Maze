import json

class TestAuthentication:
    # <--------------------Sign Up-------------------->
    def test_register(self, client, levels):
        '''Testing if we can succsessfully sign someone up'''
        _ = levels

        resp = client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )
        assert resp.status_code == 201
        assert resp.get_json()["status"] == "received"

    def test_invalid_username(self, client, levels):
        '''Testing username already taken'''
        _ = levels

        alice = client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        bad_alice = client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        assert alice.status_code == 201
        assert bad_alice.status_code == 409
        assert bad_alice.get_json()["error"] == "Username already taken"

    def test_register_without_levels(self, client):
        '''User created before a default level was introduced'''
        resp = client.post("/signup", json={"username": "alice", "password": "Test1234"})
        assert resp.status_code == 500

    # <--------------------Log In--------------------->
    def test_login(self, client):
        '''Testing Log In'''
        # Sign someone in
        client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        # Person Logs in
        resp = client.post(
            "/login",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        assert resp.status_code == 200
        assert resp.get_json()["access_token"]
        assert resp.get_json()["user"]["username"] == "alice"

    def test_invalid_username_login(self, client):
        '''Testing unkown username'''
        # Sign someone in
        client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        # Person Logs in with unkown username
        resp = client.post(
            "/login",
            data=json.dumps({"username": "Meruem king of Ants", "password": "Test1234"}),
            content_type="application/json",
        )

        assert resp.status_code == 401
        assert resp.get_json()["error"] == "Invalid username or password"

    def test_password_fails_regex_check(self, client):
        '''The password must contain both an uppercase and a digit. The password must also be 8 digits long'''
        resp = client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Lol"}),
            content_type="application/json",
        )

        assert resp.status_code == 409
        assert resp.get_json()["error"] == "Password must be 8+ characters with an uppercase letter and digit"

    def test_invalid_password(self, client):
        '''Testing invalid password'''
        # Sign someone in
        client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )

        # Person chooses the incorrect password
        resp = client.post(
            "/login",
            data=json.dumps({"username": "alice", "password": "321tset"}),
            content_type="application/json",
        )

        assert resp.status_code == 401
        assert resp.get_json()["error"] == "Invalid username or password"

    def test_me_with_valid_token(self, client):
        client.post(
            "/signup",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )
        login = client.post(
            "/login",
            data=json.dumps({"username": "alice", "password": "Test1234"}),
            content_type="application/json",
        )
        token = login.get_json()["access_token"]

        response = client.get("/me", headers={"Authorization": f"Bearer {token}"})

        assert response.status_code == 200
        assert response.get_json()["username"] == "alice"

    def test_not_logged_in(self, client):
        response = client.get("/me")
        data = response.get_json()

        assert response.status_code == 401
        assert "msg" in data

        


# cd backend
# pytest tests/test_registration