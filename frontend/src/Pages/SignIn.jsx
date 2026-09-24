import React, { useEffect, useState } from "react";
import "../css/SignIn.css";
import {useAuth} from "../Providers/Authentication/AuthProvider"


export default function SignIn() {
    const [username, setUsername] = useState("");   // For testing
    const [password, setPassword] = useState("");

    const { Logout, SignIn, error } = useAuth()

    async function handleSubmit(e){
        e.preventDefault();

        const formData = new FormData(e.target);
        const username = formData.get("username")
        const password = formData.get("password")
        // Moment of truth
        try {
            await SignIn(username, password)
        } catch (err) {
            console.log(err);
        }
        setUsername(username)
        setPassword(password)
    }

    return (
        <>
            <p>Sign In</p>
            <form onSubmit={handleSubmit}>
                <label>Enter your username:
                    <input
                        name = "username"
                        type = "text" 
                        required
                    />
                </label>
                <p>Current username: {username}</p>

                <label>
                    Enter your password:
                    <input
                        name = "password"
                        type = "password"
                        required
                    />
                    <p>Current password: {password}</p>
                    {error && <p>{error}</p>}
                </label>

                <label>
                    <button type="submit">Sign In</button>
                </label>
            </form>

            <button onSubmit={Logout}>
                Emergency Logout
            </button>
        </>
    );
}