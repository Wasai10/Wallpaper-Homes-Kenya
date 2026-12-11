import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FaFeatherAlt, FaLayerGroup, FaUser, FaShoppingCart, FaBars, FaTimes, FaEye, FaCalculator, FaChevronDown, FaSpa, FaGem, FaMapMarkerAlt } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi2';
import logo from '../../assets/Images/Logo white.png';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dropdownHover, setDropdownHover] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Read live cart and auth states if available, with safe fallbacks
  let totalItems = 1;
  let userTarget = '/login';

  try {
    const cart = useCart();
    if (cart && typeof cart.totalItems === 'number') {
      totalItems = cart.totalItems;
    }
  } catch (e) {
    // safe fallback
  }

  try {
    const auth = useAuth();
    if (auth && auth.isAuthenticated) {
      userTarget = '/account';
    }
  } catch (e) {
    // safe fallback
  }

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setDropdownHover(false);
  };

  const handleMapClick = (e) => {
    if (e) e.preventDefault();
    closeMenu();
    if (location.pathname === '/') {
      const el = document.getElementById('store-location');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#store-location');
    setTimeout(() => {
      const el = document.getElementById('store-location');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/location');
      }
    }, 120);
  };

  // Check if any wallpaper collection route is currently active
  const isWallpaperRouteActive = ['/floral', '/textured', '/marble', '/soft', '/victorian', '/patterned', '/shop'].includes(location.pathname);

  return (
    <header className="purewear-header">
      {/* 1. ANNOUNCEMENT BAR (very top) */}
      <div className="purewear-announcement-bar">
        <div className="container d-flex align-items-center justify-content-between p-0">
          <span>Delivery Across Kenya</span>
          <button
            type="button"
            className="purewear-top-location-btn d-inline-flex align-items-center gap-1 text-white border-0 bg-transparent p-0"
            onClick={handleMapClick}
            title="View Showroom on Map"
            style={{ cursor: 'pointer', fontSize: '0.8rem', letterSpacing: '0.05em' }}
          >
            <FaMapMarkerAlt style={{ color: '#c9a24d' }} />
            <span>Showroom: Westlands (Map)</span>
          </button>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <nav className="purewear-navbar">
        <div className="purewear-nav-container">
          {/* Left: Logo & Brand Name */}
          <Link to="/" className="purewear-brand" onClick={closeMenu}>
            <img src={logo} alt="Wallpaper Homes Kenya" className="purewear-logo" />
            <span className="purewear-brand-title">Wallpaper Homes Kenya</span>
          </Link>

          {/* Desktop & Collapsible Links */}
          <div className={`purewear-nav-menu ${menuOpen ? 'active' : ''}`}>
            <ul className="purewear-nav-links">
              {/* Item 1: Home */}
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `purewear-nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>Home</span>
                </NavLink>
              </li>

              {/* Item 2: Shop Wallpapers (Dropdown with Soft, Textured, Patterned) */}
              <li
                className="purewear-dropdown-item-wrapper"
                onMouseEnter={() => setDropdownHover(true)}
                onMouseLeave={() => setDropdownHover(false)}
              >
                <button
                  type="button"
                  className={`purewear-nav-link purewear-dropdown-toggle ${isWallpaperRouteActive ? 'active' : ''}`}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  aria-expanded={dropdownOpen || dropdownHover}
                >
                  <span>Shop Wallpapers</span>
                  <FaChevronDown
                    className={`purewear-dropdown-arrow ${(dropdownOpen || dropdownHover) ? 'rotated' : ''}`}
                  />
                </button>

                <div className={`purewear-dropdown-menu ${(dropdownOpen || dropdownHover) ? 'show' : ''}`}>
                  <NavLink
                    to="/floral"
                    className={({ isActive }) => `purewear-dropdown-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <FaSpa className="purewear-nav-icon" />
                    <span>Floral Wallpapers</span>
                  </NavLink>

                  <NavLink
                    to="/textured"
                    className={({ isActive }) => `purewear-dropdown-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <FaLayerGroup className="purewear-nav-icon" />
                    <span>Textured Wallpapers</span>
                  </NavLink>

                  <NavLink
                    to="/marble"
                    className={({ isActive }) => `purewear-dropdown-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <FaGem className="purewear-nav-icon" />
                    <span>Marble Wallpapers</span>
                  </NavLink>

                  <NavLink
                    to="/soft"
                    className={({ isActive }) => `purewear-dropdown-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <FaFeatherAlt className="purewear-nav-icon" />
                    <span>Plain & Soft Wallpapers</span>
                  </NavLink>

                  <NavLink
                    to="/victorian"
                    className={({ isActive }) => `purewear-dropdown-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <HiSparkles className="purewear-nav-icon" />
                    <span>Victorian & Luxury</span>
                  </NavLink>

                  <div className="purewear-dropdown-divider"></div>

                  <NavLink
                    to="/shop"
                    className={({ isActive }) => `purewear-dropdown-link text-gold ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <span>View All Collections →</span>
                  </NavLink>
                </div>
              </li>

              {/* Item 3: Visualizer */}
              <li>
                <NavLink
                  to="/visualizer"
                  className={({ isActive }) => `purewear-nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <FaEye className="purewear-nav-icon" />
                  <span>Visualizer</span>
                </NavLink>
              </li>

              {/* Item 4: Calculator & Quotation */}
              <li>
                <NavLink
                  to="/calculator"
                  className={({ isActive }) => `purewear-nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <FaCalculator className="purewear-nav-icon" />
                  <span>Calculator & Quotation</span>
                </NavLink>
              </li>

              {/* Mobile Only: Showroom Map */}
              <li className="d-lg-none">
                <button
                  type="button"
                  className="purewear-nav-link border-0 bg-transparent text-start w-100"
                  onClick={handleMapClick}
                >
                  <FaMapMarkerAlt className="purewear-nav-icon" />
                  <span>Showroom Location & Map</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Far Right: Map, User & Cart Icons */}
          <div className="purewear-nav-actions">
            <button
              type="button"
              className="purewear-action-icon purewear-map-btn"
              onClick={handleMapClick}
              title="Showroom Location & Map"
              aria-label="Showroom Location & Map"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
            >
              <FaMapMarkerAlt />
            </button>

            <Link to={userTarget} className="purewear-action-icon" aria-label="User Account" onClick={closeMenu}>
              <FaUser />
            </Link>

            <Link to="/cart" className="purewear-action-icon purewear-cart-icon" aria-label="Shopping Cart" onClick={closeMenu}>
              <FaShoppingCart />
              <span className="purewear-cart-badge">{totalItems}</span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              className="purewear-hamburger"
              onClick={toggleMenu}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
