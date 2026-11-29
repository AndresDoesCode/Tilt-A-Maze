import { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../../api'

// Create Context
const UnlockedLevelContext = createContext(null);

// Create Provider
export function UnlockedLevelProvider({children}){

}

//Accsessing Context
export function useUnlocked(){
    const ctx = useContext(UnlockedLevelContext)
    if (!ctx) throw new Error("useUnlocked must be used within an AuthProvider");
    return ctx
}