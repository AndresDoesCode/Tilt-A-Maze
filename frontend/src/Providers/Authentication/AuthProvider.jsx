import { createContext, useState, useContext } from 'react';

// Creating the variable that holds the context
const AuthContext = createContext(null)

// The Provider itself
export function AuthProvider({ children }) {
    const [contextValue, setContextValue] = useState(null);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}
//return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;

// Retrieving the context
export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
    return ctx;
}