import { Hero } from "../components/Hero"
import { NavBar } from "../components/NavBar"
import { WhyGoldenTable } from "../components/WhyGoldenTable"
import { FeaturedRestaurants } from "./FeaturedRestaurants"

export const HomePage = () => {
    return (
        <>
            <NavBar />
            <Hero />
            <FeaturedRestaurants />
            <WhyGoldenTable/>
        </>
    )
}