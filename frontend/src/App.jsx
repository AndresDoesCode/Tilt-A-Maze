import { Route,Routes } from 'react-router-dom'
import Game_Selection from './Pages/Game_Selection'
import SignIn from './Pages/SignIn'
import LogIn from './Pages/LogIn'
import "./css/Global.css"
import T1 from './Pages/test_level'

function App() {
  return (
    <>
      <Routes>
        <Route index element={<LogIn/>}/>
        <Route path='/sign-in' element={<SignIn/>}/>
        <Route path='/Test' element = {<T1/>}/>
      </Routes>
    </>
  )
}

export default App
