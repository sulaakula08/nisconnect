import { Link, NavLink } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import "./Navbar.css";
import ThemeToggle from "./ThemeToggle";

const activeStyle = ({ isActive }) => ({
    color: isActive ? "var(--accent)" : "inherit",
});

export default function Navbar() {
    const theme = useAppStore((s) => s.theme);
    const setTheme = useAppStore((s) => s.setTheme);
    const currentUserId = useAppStore((s) => s.currentUserId);
    const users = useAppStore((s) => s.users);
    const logout = useAppStore((s) => s.logout);

    const me = users.find((u) => u.id === currentUserId);

    return (
        <header className="nav">
            <Link to="/" className="brand">
                nisconnect
            </Link>
            <nav className="nav-links">
                <NavLink to="/" style={activeStyle}>
                    Home
                </NavLink>
                <NavLink to="/menu" style={activeStyle}>
                    Menu
                </NavLink>
                <NavLink to="/chat" style={activeStyle}>
                    Chat
                </NavLink>
                <NavLink to="/admin" style={activeStyle}>
                    Admin
                </NavLink>
            </nav>
            <div className="nav-right">
                <ThemeToggle />
                {me ? (
                    <>
                        <NavLink to={`/profile/${me.id}`} className="me">
                            @{me.handle}
                        </NavLink>
                        <button className="btn" onClick={logout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <NavLink to="/auth" className="btn primary">
                        Sign in
                    </NavLink>
                )}
            </div>
        </header>
    );
}
