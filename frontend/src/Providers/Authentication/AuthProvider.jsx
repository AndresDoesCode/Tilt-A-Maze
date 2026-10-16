import { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../../api'

/**
 * When creating a provider, there are 3 phases
 *  1.) Create the context
 *  2.) Create a provider.
 *          The (value) parameter of <context.Provider/> is what determines everything that
 *          is contained within the context
 *  3.) Create a way to retrieve the values withing the context
 */

// Creating the variable that holds the context
const AuthContext = createContext(null)

// The Provider itself
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);


    useEffect(()=>{
        const token = localStorage.getItem("access_token");
        if (!token) {
            setLoading(false);
            return;
        }
        authAPI.me()
            .then(setUser) 
            .catch((err) => {
                localStorage.removeItem("access_token");
                setUser(null);
                setError(err.message)
            })
            .finally(() => setLoading(false));  // Runs unconditionally whether or not the promise is resolved
    }, []);

    function Logout(){
        localStorage.removeItem("access_token")
        setUser(null)
        setError("")
    }

    async function Login(username, password) {
        try{
            const data = await authAPI.login(username, password)
            localStorage.setItem("access_token", data.access_token)
            setUser(data.user)
            setError("")
        } catch(err) {
            Logout()
            setError(err.message)
        }
    }

    async function SignIn(username, password) {
        try{
            await authAPI.register(username, password)      // If there is a failure, it can only happen here
            await Login(username, password)
        } catch(err){
            Logout()
            setError(err.message)
        }
    }

    // Here are the things we want available within our context
    const values = {user, SignIn, Login, Logout, error, loading}
    return (
        <AuthContext.Provider value={values}>
            {children}
        </AuthContext.Provider>
    );
}


// Retrieving the context
export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
    return ctx;
}