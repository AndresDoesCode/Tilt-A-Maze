import React from "react";
import "../css/Registration.css"

export default function Registration(){
    function handleButton(){
        fetch('http://127.0.0.1:5001/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'John', password:'12345' })
        })
        .then(res => res.json())
        .then(data => console.log("Response from Flask:", data))
        .catch(err => console.error("Error communicating with Flask:", err));

    }


    return (
        <>
            <div style={containerStyle}>
                <button onClick={handleButton} style={buttonStyle}>
                    Test DB Registration
                </button>
            </div>
        </>
    )
}

// Quick inline styles for easy testing
const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f4f4f9'
};

const buttonStyle = {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#ffffff',
    backgroundColor: '#007bff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'background-color 0.2s ease'
};