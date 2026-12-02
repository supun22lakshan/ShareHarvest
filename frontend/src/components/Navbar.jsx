import { useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const closeMenu = () => setOpen(false);
  const signOut = () => { logout(); closeMenu(); navigate("/"); };

  return <header className="navbar-wrap"><nav className="navbar container" aria-label="Main navigation">
    <Link className="brand" to="/" onClick={closeMenu} aria-label="ShareHarvest home"><span className="brand-mark" aria-hidden="true">S</span><span>Share<strong>Harvest</strong></span></Link>
    <button className="menu-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="main-menu" aria-label={open ? "Close navigation" : "Open navigation"}><span /><span /><span /></button>
    <div className={`nav-links ${open ? "open" : ""}`} id="main-menu">
      <NavLink to="/" onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>Home</NavLink>
      <NavLink to="/donations" onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>Find Food</NavLink>
      {user?.role === "ADMIN" && <NavLink to="/admin/reports" onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>Admin Review</NavLink>}
      {user?.role === "PROVIDER" && <>
        <NavLink to="/manage" onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>Manage Donations</NavLink>
        <NavLink to="/donate" onClick={closeMenu} className={`nav-cta ${location.pathname === "/donate" ? "active" : ""}`}>Donate Food</NavLink>
      </>}
      {user ? <><span className="nav-user">Hi, {user.name}</span><button className="nav-auth-button" type="button" onClick={signOut}>Log out</button></> :
        <><NavLink to="/login" onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>Log in</NavLink><NavLink to="/register" onClick={closeMenu} className="nav-cta">Register</NavLink></>}
    </div>
  </nav></header>;
}
