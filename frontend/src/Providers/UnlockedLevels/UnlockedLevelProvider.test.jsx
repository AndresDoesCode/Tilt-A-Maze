import { render, screen, act } from "@testing-library/react";
import { UnlockedLevelProvider, useUnlocked } from "./UnlockedLevelProvider.jsx";
import { api } from "../../api.js";

// Replace the real api module so no network calls happen
jest.mock("../../api.js", () => ({
    api: { getUnlocked: jest.fn(), unlockLevel: jest.fn() },
}));

function TestComponent() {
    const { unlocked, error, loading, unlockNext } = useUnlocked();
    return (
        <div>
            <p>{JSON.stringify({ unlocked })}</p>
            <p>{JSON.stringify({ error })}</p>
            <p>{JSON.stringify({ loading })}</p>
            <button onClick={unlockNext}>Unlock Next</button>
        </div>
    );
}

// Renders the provider and waits for the initial fetch to settle
async function renderProvider() {
    await act(async () => {
        render(
            <UnlockedLevelProvider>
                <TestComponent />
            </UnlockedLevelProvider>
        );
    });
}

const makeUnlock = (n) => ({
    user_id: 1,
    level_id: n,
    level_number: n,
    unlocked_at: "2026-10-14T18:50:20-05:00",
});

describe("UnlockedLevelProvider setup", () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    test("useUnlocked throws when used outside the provider", () => {
        const spy = jest.spyOn(console, "error").mockImplementation(() => {});

        expect(() => render(<TestComponent />)).toThrow(
            "useUnlocked must be used within an UnlockedLevelProvider"
        );

        spy.mockRestore();
    });
});

describe("Fetching unlocked levels", () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    test("starts loading with an empty list", () => {
        // A promise that never resolves keeps the provider in its initial state
        api.getUnlocked.mockReturnValue(new Promise(() => {}));

        render(
            <UnlockedLevelProvider>
                <TestComponent />
            </UnlockedLevelProvider>
        );

        expect(screen.getByText(/"unlocked":\[\]/)).toBeInTheDocument();
        expect(screen.getByText(/"loading":true/)).toBeInTheDocument();
    });

    test("fetches on mount and stores the levels", async () => {
        api.getUnlocked.mockResolvedValueOnce([makeUnlock(1), makeUnlock(2)]);

        await renderProvider();

        expect(api.getUnlocked).toHaveBeenCalledTimes(1);
        expect(screen.getByText(/"level_number":1/)).toBeInTheDocument();
        expect(screen.getByText(/"level_number":2/)).toBeInTheDocument();
        expect(screen.getByText(/"error":""/)).toBeInTheDocument();
        expect(screen.getByText(/"loading":false/)).toBeInTheDocument();
    });

    test("sets an error and empty list when the fetch fails", async () => {
        api.getUnlocked.mockRejectedValueOnce(new Error("Failed to fetch levels"));

        await renderProvider();

        expect(screen.getByText(/"unlocked":\[\]/)).toBeInTheDocument();
        expect(screen.getByText(/"error":"Failed to fetch levels"/)).toBeInTheDocument();
        expect(screen.getByText(/"loading":false/)).toBeInTheDocument();
    });
});

describe("unlockNext", () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    test("requests the level after the current count and appends it", async () => {
        api.getUnlocked.mockResolvedValueOnce([makeUnlock(1)]);
        api.unlockLevel.mockResolvedValueOnce(makeUnlock(2));

        await renderProvider();

        await act(async () => {
            screen.getByText("Unlock Next").click();
        });

        expect(api.unlockLevel).toHaveBeenCalledWith(2);
        expect(screen.getByText(/"level_number":1/)).toBeInTheDocument();
        expect(screen.getByText(/"level_number":2/)).toBeInTheDocument();
        expect(screen.getByText(/"error":""/)).toBeInTheDocument();
    });

    test("keeps the list unchanged and sets an error when the unlock fails", async () => {
        api.getUnlocked.mockResolvedValueOnce([makeUnlock(1)]);
        api.unlockLevel.mockRejectedValueOnce(new Error("Level failed to properly unlock"));

        await renderProvider();

        await act(async () => {
            screen.getByText("Unlock Next").click();
        });

        expect(screen.queryByText(/"level_number":2/)).not.toBeInTheDocument();
        expect(screen.getByText(/"level_number":1/)).toBeInTheDocument();
        expect(screen.getByText(/"error":"Level failed to properly unlock"/)).toBeInTheDocument();
    });

    test("clears a previous error after a successful unlock", async () => {
        // Initial fetch fails, which sets an error and leaves the list empty
        api.getUnlocked.mockRejectedValueOnce(new Error("Failed to fetch levels"));
        api.unlockLevel.mockResolvedValueOnce(makeUnlock(1));

        await renderProvider();
        expect(screen.getByText(/"error":"Failed to fetch levels"/)).toBeInTheDocument();

        await act(async () => {
            screen.getByText("Unlock Next").click();
        });

        expect(api.unlockLevel).toHaveBeenCalledWith(1);
        expect(screen.getByText(/"error":""/)).toBeInTheDocument();
        expect(screen.getByText(/"level_number":1/)).toBeInTheDocument();
    });
});