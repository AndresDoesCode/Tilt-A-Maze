import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom"

import "../css/LogIn.css";
import {useAuth} from "../Providers/Authentication/AuthProvider"


export default function LogIn() {
    const [username, setUsername] = useState("");   // For testing
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const { Logout, Login, error, user } = useAuth()

    //"dashboard does not exist"
    // useEffect(() => {
    //     if (user) navigate("/dasboard");
    // }, [user, navigate]);

    async function handleSubmit(e){
        e.preventDefault();

        const formData = new FormData(e.target);
        const username = formData.get("username")
        const password = formData.get("password")
        // Moment of truth
        try {
            await Login(username, password)
        } catch (err) {
            console.log(err);
        }
        setUsername(username)
        setPassword(password)
    }

    return (
        <>
            <p>Log In</p>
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
                    <button type="submit">LogIn</button>
                </label>
            </form>

            <button onClick={Logout}>
                Emergency Logout
            </button>
            <Link to="/sign-in">Don't have an account? Create one!</Link>
        </>
    );
}