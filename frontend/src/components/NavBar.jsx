import { useState, useEffect } from "react";
import { Menu, Search } from "lucide-react";
import "./NavBar.css";

export const NavBar = ({ scroll }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((previous) => (previous ? y > 20 : y > 80));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (

    <header className="nav-bar-wrapper">
      <nav className={`nav-bar-container ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-bar-left-side">
          <button type="button" className="nav-btn" aria-label="Open menu">
            <Menu size={20} />
            <span>MENU</span>
          </button>
        </div>

        <div className="nav-bar-center">

          <img
            className="nav-logo default-logo"
            src="/thicker%20logo.png"
            alt="Golden Table"
            onClick={scroll}
          />

          <img
            className="nav-logo compact-logo"
            src="/newLogos/text-logo.png.png"
            alt=""
            aria-hidden="true"
            onClick={scroll}

          />
        </div>

        <div className="nav-bar-right-side">
          <button
            type="button"
            className="nav-btn"
            aria-label="Search a restaurant"
          >
            <Search size={20} />
            <span>SEARCH A RESTAURANT</span>
          </button>
        </div>
      </nav>
    </header>
  );
};