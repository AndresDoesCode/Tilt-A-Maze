import '../css/UnlockedLevels.css'
import React, { useEffect, useState } from "react";
import { api } from "../api"

export default function UnlockedLevels(){
    const [unlocked, setUnlocked] = useState([])

    useEffect(() => {
        //Query the levels
        api.getUnlocked()
            .then(setUnlocked)
            // Write Gaurds
    },[])

    return (
        <>
            <p>unlocked</p>

            <ul>
                {unlocked.map((level) => (
                    <li key={level.id}>
                        Level {level.level_number} ({level.num_rows}x{level.num_cols}), unlocked {level.unlocked_at}
                        <pre>{JSON.stringify(level.layout)}</pre>
                    </li>
                ))}
                {/* Create Links in the future */}
            </ul>
        </>
    )
}