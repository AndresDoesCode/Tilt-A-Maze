import { StrictMode } from 'react'
import "../css/Dashboard.css"
import { useAuth } from "../Providers/Authentication/AuthProvider"
import { Link } from "react-router-dom";

function Dashboard(){
    const { Logout } = useAuth()

    return(
        <>
            <div className='GS_Container'>
                <div className='GS_Title'>
                    <h1 style={{fontSize: '3em'}}>The Maze</h1>
                </div>
                <div className='GS_Button_Alignment'>
                    <button className='GS_Button'>
                        <Link to='level-select'>
                            <p style={{fontSize: '1.5em'}}>Play Game</p>
                        </Link>
                    </button>
                    <button className='GS_Button'>
                        <p style={{fontSize: '1.5em'}}>Reset Progress</p>
                    </button>
                    <button className='GS_Button'>
                        <p style={{fontSize: '1.5em'}}>How to Play</p>
                    </button> 
                </div>

                <button onClick={Logout}>Log Out (testing)</button>
            </div>
        </>
    )
}

export default Dashboard