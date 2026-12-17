import {
    UserRound,
    Home,
    CalendarCheck,
    Bookmark,
    Armchair,
    History,
    Settings,
    HelpCircle,
    LogOut,
    X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Menu.css';

export const MenuComponent = ({ isOpen, onClose }) => {
    const navigate = useNavigate();

    const handleNavigate = (path) => {
        navigate(path);
        onClose();
    };

    return (
        <>
            <div
                className={`menu-overlay ${isOpen ? 'open' : ''}`}
                onClick={onClose}
            />

            <aside className={`menu-page ${isOpen ? 'open' : ''}`}>
                <div className="menu-container">
                    <div className="menu-top-bar">
                        <button
                            type="button"
                            className="menu-close-btn"
                            onClick={onClose}
                            aria-label="Close menu"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="menu-header">
                        <UserRound />
                        <p>My Profile</p>
                        <p>Personal information and account settings</p>
                    </div>

                    <div className="menu-list">
                        <ul>
                            <li onClick={() => handleNavigate('/')}>
                                <Home />
                                <div>
                                    <span>Home</span>
                                    <p>Back to the main page</p>
                                </div>
                            </li>
                            <li>
                                <CalendarCheck />
                                <div>
                                    <span>My Reservations</span>
                                    <p>Upcoming and past bookings</p>
                                </div>
                            </li>
                            <li>
                                <Bookmark />
                                <div>
                                    <span>Saved Restaurants</span>
                                    <p>Restaurants you want to visit</p>
                                </div>
                            </li>
                            <li>
                                <Armchair />
                                <div>
                                    <span>Favorite Tables</span>
                                    <p>Your preferred tables and seating spots</p>
                                </div>
                            </li>
                            <li>
                                <History />
                                <div>
                                    <span>Dining History</span>
                                    <p>Your previous dining experiences</p>
                                </div>
                            </li>
                            <li>
                                <Settings />
                                <div>
                                    <span>Settings</span>
                                    <p>Language, notifications and preferences</p>
                                </div>
                            </li>
                            <li>
                                <HelpCircle />
                                <div>
                                    <span>Help & Support</span>
                                    <p>Get assistance with reservations or your account</p>
                                </div>
                            </li>
                        </ul>
                    </div>

                    <div className="menu-footer">
                        <LogOut />
                        <p>Log Out</p>
                    </div>
                </div>
            </aside>
        </>
    );
};