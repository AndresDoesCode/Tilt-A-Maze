import '../css/LevelSelect.css'
import {useUnlocked} from '../Providers/UnlockedLevels/UnlockedLevelProvider.jsx'

export default function LevelSelect(){
    const {unlocked, error, loading} = useUnlocked()

    return (
        <>
            <p>unlocked</p>

            <ul>
                {unlocked.map((level) => (
                    <li key={level.id}>
                        Level {level.level_number}
                        <pre>{JSON.stringify(level.layout)}</pre>
                    </li>
                ))}
                {/* Create Links in the future */}
            </ul>
        </>
    )
}