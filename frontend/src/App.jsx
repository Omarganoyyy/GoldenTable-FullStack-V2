import { Route, Routes } from "react-router-dom"
import { HomePage } from "./pages/HomePage"
import { LoginPage } from "./pages/LoginPage"
import { SignupPage } from "./pages/SignupPage"
import { useRef } from "react"

const App = () => {

  const sectionRef = useRef(null)

  function handleScrollFeaturedRestaurants() {
    sectionRef.current?.scrollIntoView({
      behavior: 'smooth', // 'smooth' for animation, 'auto' for instant jump
      block: 'end',     // aligns element to the 'start', 'center', or 'end' of the viewport
    });
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage scroll={handleScrollFeaturedRestaurants} sectionRef={sectionRef}/>}></Route>
      <Route path="/login" element={<LoginPage />}></Route>
      <Route path="/signup" element={<SignupPage />}></Route>
    </Routes>
  )
}

export default App