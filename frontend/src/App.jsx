import { Route,Routes } from 'react-router-dom'
import Game_Selection from './Pages/Game_Selection'
import SignIn from './Pages/SignIn'
import LogIn from './Pages/LogIn'
import "./css/Global.css"
import T1 from './Pages/test_level'
import ProtectedRoute from './ProtectedRoute'

function App() {
  return (
    <>
      <Routes>
        <Route index element={<LogIn />} />
        <Route path='sign-in' element={<SignIn />} />
        <Route path='Test' element={<T1 />} />
        <Route element={<ProtectedRoute />}>
          <Route path='dashboard' element={<Game_Selection />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
