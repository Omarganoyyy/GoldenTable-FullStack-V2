import { Link } from "react-router-dom"
import './Hero.css'

export function Hero() {

    return (

        <div className="hero">

            < div className="left-side" >
                <p>
                    Choose
                    <br />
                    Your
                    <br />
                    Perfect Table.
                </p>
            </div >


            <div className="center">

                <div className="buttons">
                    <Link to='/restaurants'>Reserve Now</Link>
                    <Link to='/restaurants'>Explore Restaurants</Link>
                </div>


                <div className="table">
                    <img src={'../../public/table-png.png'} alt="Table" />
                </div>

            </div>


            <div className="right-side">
                <p>
                    Where
                    <br />
                    Every
                    <br />
                    Seat Matters
                </p>
            </div>

        </div >

    )
}
