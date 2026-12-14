import { Hero } from "../components/Hero"
import { NavBar } from "../components/NavBar"
import { WhyGoldenTable } from "../components/WhyGoldenTable"
import { FeaturedRestaurants } from "./FeaturedRestaurants"

export const HomePage = ({ handleScrollFeaturedRestaurants, sectionRefFeatured, sectionRefHero, handleScrollHero }) => {
    return (
        <>
            <NavBar scroll={handleScrollHero} />
            <Hero sectionRefHero={sectionRefHero} scrollToFeatured={handleScrollFeaturedRestaurants} />
            <FeaturedRestaurants sectionRef={sectionRefFeatured} />
            <WhyGoldenTable />
        </>
    )
}