import { Route,Routes } from 'react-router-dom'
import Dashboard from './Pages/Dashboard'
import SignIn from './Pages/SignIn'
import LogIn from './Pages/LogIn'
import "./css/Global.css"
import GameBoard from './Pages/GameBoard'
import ProtectedRoute from './ProtectedRoute'
import UnauthenticatedRoute from './UnauthenticatedRoute'
import NotFound from "./NotFound"
import LevelSelect from "./Pages/LevelSelect"
import RequiredUnlock from "./RequiredUnlock"

function App() {
  return (
    <>
      <Routes>
        <Route element = {<UnauthenticatedRoute/>}>
          <Route path='log-in' element={<LogIn />} />
          <Route path='sign-in' element={<SignIn />} />
        </Route>
        {/* Note: UnlockedLevelProvider is found inside <ProtectedRoute/> */}
        <Route element={<ProtectedRoute />}>
          <Route index element={<Dashboard />} />
          <Route path='level-select' element={<LevelSelect/>}/>
          <Route path="/level/:id" element={<RequiredUnlock/>}>
            <Route index element={<GameBoard/>}/>
          </Route>
        </Route>
        <Route path='*' element={<NotFound/>}/>
      </Routes>
    </>
  )
}

export default App
