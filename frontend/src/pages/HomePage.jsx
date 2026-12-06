import { Hero } from "../components/Hero"
import { NavBar } from "../components/NavBar"

export const HomePage = ({ loginData }) => {
    return (
        <>
            <NavBar loginData={loginData} />
            <Hero />
        </>
    )
}