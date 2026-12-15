import { Navigate, Outlet } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useUnlocked } from "./Providers/UnlockedLevels/UnlockedLevelProvider.jsx";

export default function RequiredUnlock(){
    const { id } = useParams()
    const { unlocked, loading } = useUnlocked()

    if (loading) return <h1>Loading... </h1>;
    
    if (!unlocked.some(u => u.level_id === Number(id))) {
        return <Navigate to="/level-select" replace />
    }

    return (<Outlet/>)
}