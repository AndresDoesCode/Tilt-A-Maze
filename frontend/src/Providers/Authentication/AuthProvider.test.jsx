import { render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthProvider.jsx";
import { authAPI } from "./AuthAPI.js";

describe("authAPI test", () => {
    test("Backend reachable", async ()=>{
        result = await authAPI.test();
        expect(result).toEqual({"status": "received"});
    })

})

// curl http://localhost:5001/Test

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
    expect(screen.getByText("null")).toBeInTheDocument();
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