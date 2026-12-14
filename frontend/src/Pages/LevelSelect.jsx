import '../css/LevelSelect.css'
import { Link } from "react-router-dom";
import {useUnlocked} from '../Providers/UnlockedLevels/UnlockedLevelProvider.jsx'

export default function LevelSelect(){
    const {unlocked, error, loading} = useUnlocked()

    return (
        <>
            <p>unlocked</p>

            <ul>
                {unlocked.map((u) => (
                    <li key={u.level_id}>
                        <Link to={`/level/${u.level_id}`}>
                            Level id {u.level_id} : 
                            Level {u.level_number}
                        </Link>
                    </li>
                ))}
                {/* Create Links in the future */}
            </ul>
        </>
    )
}