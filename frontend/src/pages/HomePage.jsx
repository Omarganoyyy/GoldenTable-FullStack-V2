import { Hero } from "../components/Hero"
import { NavBar } from "../components/NavBar"
import { WhyGoldenTable } from "../components/WhyGoldenTable"
import { FeaturedRestaurants } from "./FeaturedRestaurants"

export const HomePage = ({ scroll, sectionRef }) => {
    return (
        <>
            <NavBar />
            <Hero scroll={scroll} />
            <FeaturedRestaurants sectionRef={sectionRef} />
            <WhyGoldenTable />
        </>
    )
}