import { House, Search, User, Info } from "lucide-react";
import "./NavBar.css";
import { Link } from "react-router-dom";

export function NavBar() {

  return (
    <div className="nav-bar">
      <div className="left-side">
        <Link to={'/'}><img src={"../../public/logo-png.PNG"} alt="Logo" /></Link>
      </div>

      <div className="center">
        <Link to={'/'}><img src={'../../public/text-png.png'} alt="Logo Text" /></Link>
      </div>

      <div className="right-side">
        <ul>
          <li>
            <Link to={'/'} aria-label="Home"><House /></Link>
          </li>

          <li>
            <Link aria-label="Search">
              <Search />
            </Link>
          </li>

          <li>
            <Link to="/profile" aria-label="Profile">
              <User />
            </Link>
          </li>

          <li>
            <Link aria-label="Info">
              <Info />
            </Link>
          </li>
        </ul>
      </div>



    </div>
  );
}
