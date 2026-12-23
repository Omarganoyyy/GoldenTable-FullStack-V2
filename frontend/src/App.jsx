import { Route, Routes } from "react-router-dom"
import { HomePage } from "./pages/HomePage"
import { LoginPage } from "./pages/LoginPage"
import { SignupPage } from "./pages/SignupPage"
import { useRef } from "react"
import { ConfirmEmailPage } from "./pages/ConfirmEmail"
import { RestaurantMap } from "./pages/RestaurantMap"
import { RestaurantsPage } from "./pages/RestaurantsPage"

const App = () => {

  const sectionRefFeatured = useRef(null)

  function handleScrollFeaturedRestaurants() {
    sectionRefFeatured.current?.scrollIntoView({
      behavior: 'smooth', // 'smooth' for animation, 'auto' for instant jump
      block: 'end',     // aligns element to the 'start', 'center', or 'end' of the viewport
    });
  }

  const sectionRefHero = useRef(null)

  function handleScrollHero() {
    sectionRefHero.current?.scrollIntoView({
      behavior: "smooth",
      block: 'end'
    })
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage handleScrollFeaturedRestaurants={handleScrollFeaturedRestaurants} sectionRefFeatured={sectionRefFeatured} handleScrollHero={handleScrollHero} sectionRefHero={sectionRefHero} />}></Route>
      <Route path="/login" element={<LoginPage />}></Route>
      <Route path="/signup" element={<SignupPage />}></Route>
      <Route path="/confirm-email" element={<ConfirmEmailPage />}></Route>
      <Route path="/table/:restaurantId" element={<RestaurantMap />}></Route>
      <Route path="restaurants" element={<RestaurantsPage />}></Route>
    </Routes>
  )
}

export default App