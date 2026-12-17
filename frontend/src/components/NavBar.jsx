import { useState, useEffect } from "react";
import { Menu, Search } from "lucide-react";
import "./NavBar.css";
import { MenuComponent } from "./Menu";
import { useNavigate } from "react-router-dom";

export const NavBar = ({ scroll }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((previous) => (previous ? y > 20 : y > 80));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleMenu() {
    setMenu((prev) => !prev);
  }

  function handleLogoClick() {
    navigate("/");
    if (scroll) {
      scroll();
    }
  }

  return (
    <>
      <header className="nav-bar-wrapper">
        <nav className={`nav-bar-container ${scrolled ? "scrolled" : ""}`}>
          <div className="nav-bar-left-side">
            <button
              onClick={handleMenu}
              type="button"
              className="nav-btn"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
            >
              <Menu size={20} />
              <span>MENU</span>
            </button>
          </div>

          <div className="nav-bar-center">
            <img
              className="nav-logo default-logo"
              src="/thicker%20logo.png"
              alt="Golden Table"
              onClick={handleLogoClick}
            />

            <img
              className="nav-logo compact-logo"
              src="/newLogos/text-logo.png.png"
              alt=""
              aria-hidden="true"
              onClick={handleLogoClick}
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

      <MenuComponent isOpen={menu} onClose={() => setMenu(false)} />
    </>
  );
};