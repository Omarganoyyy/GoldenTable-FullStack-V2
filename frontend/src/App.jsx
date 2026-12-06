import { Route, Routes } from "react-router-dom"
import { HomePage } from "./pages/HomePage"
import { LoginPage } from "./pages/LoginPage"
import { SignupPage } from "./pages/SignupPage"
import { useState } from "react"

const App = () => {

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  return (
    <Routes>
      <Route path="/" element={<HomePage loginData={loginData} />}></Route>
      <Route path="/login" element={<LoginPage loginData={loginData} setLoginData={setLoginData} />}></Route>
      <Route path="/signup" element={<SignupPage />}></Route>
    </Routes>
  )
}

export default App