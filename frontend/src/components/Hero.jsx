import { Link } from "react-router-dom";
import "./Hero.css";

export function Hero({ sectionRefHero, scrollToFeatured }) {
  return (
    <section ref={sectionRefHero} className="hero">
      <div className="left-side">
        <p>
          Choose
          <br />
          Your
          <br />
          Perfect Table.
        </p>
      </div>

      <div className="center">
        <div className="table">
          <img src="/table-png.png" alt="Elegant dining table" />
        </div>

        <div className="buttons">
          <Link to="/" onClick={scrollToFeatured}>Featured Restaurants</Link>
          <Link to="/restaurants">Explore Restaurants</Link>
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
    </section>
  );
}
