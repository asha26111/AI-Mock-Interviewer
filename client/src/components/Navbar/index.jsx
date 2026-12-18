import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiCpu,
  FiHome,
  FiPlayCircle,
  FiClock,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { getStoredUser, logoutUser } from '../../services/authService';
import toast from '../../utils/toast';
import './index.css';

function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logoutUser();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">
            <FiCpu />
          </span>
          <span className="brand-text">
            Prep<span>AI</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>

        <nav className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            <FiHome />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/setup"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            <FiPlayCircle />
            <span>New Interview</span>
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            <FiClock />
            <span>History</span>
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            <FiUser />
            <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
          </NavLink>

          <button type="button" className="nav-logout-btn" onClick={handleLogout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
