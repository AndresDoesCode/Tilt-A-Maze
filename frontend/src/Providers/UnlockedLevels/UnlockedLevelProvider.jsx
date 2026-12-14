import { createContext, useState, useContext, useEffect } from 'react';
import { api } from '../../api'

// Create Context
const UnlockedLevelContext = createContext(null);

// Create Provider
export function UnlockedLevelProvider({children}){
    // Variables
    const [unlocked, setUnlocked] = useState([])
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // Retrieve unlocked levels
    useEffect(()=>{
        api.getUnlocked()
            .then(setUnlocked)
            .catch((err)=>{
                setUnlocked([])
                setError(err.message)
            })
            .finally(() => setLoading(false))
    }, [])

    // Unlock the next level
    function unlockNext(){
        const bestLevel = unlocked.length
        return api.unlockLevel(bestLevel + 1)
            .then((newUnlock) => {
                setUnlocked(prev => [...prev, newUnlock])
                setError("")
            })
            .catch((err) => {
                setError(err.message)
            })
    }


    const values = {unlocked, error, loading, unlockNext}
    return (
        <UnlockedLevelContext.Provider value={values}>
            {children}
        </UnlockedLevelContext.Provider>
    );
}

//Accsessing Context
export function useUnlocked(){
    const ctx = useContext(UnlockedLevelContext)
    if (!ctx) throw new Error("useUnlocked must be used within an UnlockedLevelProvider");
    return ctx
}