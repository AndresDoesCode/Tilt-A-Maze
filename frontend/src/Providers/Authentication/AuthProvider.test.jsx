import { render, screen, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthProvider.jsx";
import { authAPI } from "./AuthAPI.js";

describe("Auth Provider test", () => {
    // A minimal component whose only job is to expose what useAuth() returns
    function TestComponent() {
        const auth = useAuth();
        return <div>{JSON.stringify(auth)}</div>;
    }

    test("useAuth returns the context value when used inside AuthProvider", () => {
        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        // Right now contextValue starts as null, so this checks that
        expect(screen.getByText(/"user":null/)).toBeInTheDocument();
    });

    test("useAuth throws when used outside AuthProvider", () => {
        // Suppress the expected React error log for this test
        const spy = jest.spyOn(console, "error").mockImplementation(() => {});

        expect(() => render(<TestComponent />)).toThrow(
            "useAuth must be used within an AuthProvider"
        );

        spy.mockRestore();
    });
})

describe("Registration", () => {
    // We will test if our registration works
    function TestComponent() {
        const auth = useAuth();
        return (
            <div>
                <p>{JSON.stringify({ user: auth.user })}</p>
                <p>{JSON.stringify({ error: auth.error })}</p>
                <button onClick={() => auth.SignIn("alice", "password123")}>
                    Sign In
                </button>
            </div>
        );
    }

    function LoginTestComponent() {
        const auth = useAuth();
        return (
            <div>
                <p>{JSON.stringify({ user: auth.user })}</p>
                <p>{JSON.stringify({ error: auth.error })}</p>
                <button onClick={() => auth.Login("alice", "password123")}>
                    Log In
                </button>
            </div>
        );
    }


    beforeEach(() => {
        global.fetch = jest.fn();
    });

    afterEach(() => {
        jest.resetAllMocks();
        localStorage.clear();
    });

    test("Succsessful Login", async () => {
        // signin route
        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({status: "received"})
        })

        // login route
        fetch.mockResolvedValueOnce({
            ok: true,
            // Modify as time goes on
            json: async () => ({access_token: "fake_token123", user: {username: "Alice"}})
        })

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await act(async () => {
            screen.getByText("Sign In").click();
        });

        expect(screen.getByText(/"username":"Alice"/)).toBeInTheDocument();
        expect(screen.getByText(/"error":""/)).toBeInTheDocument();
        expect(localStorage.getItem("access_token")).toBe("fake_token123");
    })

    test(("Username Already taken"), async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({error: "Username already taken"})
        })

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await act(async () => {
            screen.getByText("Sign In").click();
        });

        expect(screen.getByText(/"user":null/)).toBeInTheDocument();
        expect(screen.getByText(/"error":"Username already taken"/)).toBeInTheDocument();
        expect(localStorage.getItem("access_token")).toBe(null);
    })

    test(("Incorrect Username/Password"), async () => {
        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({error: "Invalid email or password"})
        })

        render(
            <AuthProvider>
                <LoginTestComponent />
            </AuthProvider>
        );

        await act(async () => {
            screen.getByText("Log In").click();
        });

        expect(screen.getByText(/"user":null/)).toBeInTheDocument();
        expect(screen.getByText(/"error":"Invalid email or password"/)).toBeInTheDocument();
        expect(localStorage.getItem("access_token")).toBe(null);

    })
})