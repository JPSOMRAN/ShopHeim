import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaRegUser,
  FaRegHeart,
  FaShoppingCart,
  FaSearch,
} from "react-icons/fa";

import logo from "../assets/logosh.png";
import "../styles/Navbar.css";
import API from "../services/api";
import useCart from "../hooks/useCart";
import useWishlist from "../hooks/useWishlist";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSearchFocusedRef = useRef(false);

  // ==========================
  // STATES
  // ==========================
  const [searchTerm, setSearchTerm] = useState(
    () => new URLSearchParams(window.location.search).get("search") || ""
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const wishlistCount = wishlistItems.length;

  // ==========================
  // ACTIVE LINK CHECK
  // ==========================
  const isActiveLink = (type) => {
    const params = new URLSearchParams(location.search);
    const genderParam = (params.get("gender") || "").toLowerCase();
    const trendParam = (params.get("trend") || "").toLowerCase();

    if (type === "home") return location.pathname === "/";
    if (type === "men")
      return location.pathname === "/products" && genderParam === "men";
    if (type === "women")
      return location.pathname === "/products" && genderParam === "women";
    if (type === "sports")
      return location.pathname === "/products" && trendParam === "sports";
    if (type === "shop") {
      return (
        location.pathname === "/products" &&
        !genderParam &&
        trendParam !== "sports"
      );
    }
    return false;
  };

  // ==========================
  // SYNC SEARCH INPUT WITH URL
  // ==========================
  useEffect(() => {
    const urlSearch =
      new URLSearchParams(location.search).get("search") || "";
    setSearchTerm(urlSearch);
    setSuggestions([]);
    setShowSuggestions(false);
  }, [location.pathname, location.search]);

  // ==========================
  // LIVE SEARCH SUGGESTIONS
  // ==========================
  useEffect(() => {
    if (!isSearchFocusedRef.current) {
      return;
    }

    const delay = setTimeout(async () => {
      const keyword = searchTerm.trim();

      if (keyword.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      try {
        const { data } = await API.get(
          `/search/suggestions?query=${encodeURIComponent(keyword)}`
        );

        if (isSearchFocusedRef.current) {
          setSuggestions(Array.isArray(data) ? data : []);
          setShowSuggestions(Array.isArray(data) && data.length > 0);
        }
      } catch (error) {
        console.log(error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [searchTerm]);

  // ==========================
  // SEARCH HANDLERS
  // ==========================
  const handleSearch = () => {
    const keyword = searchTerm.trim();
    isSearchFocusedRef.current = false;

    if (!keyword) {
      navigate("/products");
    } else {
      navigate(`/products?search=${encodeURIComponent(keyword)}`);
    }

    setSuggestions([]);
    setShowSuggestions(false);
    setMenuOpen(false);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setSuggestions([]);
    setShowSuggestions(false);

    if (location.pathname === "/products") {
      const nextParams = new URLSearchParams(location.search);
      if (nextParams.has("search")) {
        nextParams.delete("search");
        const queryString = nextParams.toString();
        navigate(queryString ? `/products?${queryString}` : "/products");
      }
    }
  };

  const handleSuggestionSelect = (text, closeMobile = false) => {
    isSearchFocusedRef.current = false;
    setSearchTerm(text);
    setShowSuggestions(false);
    setSuggestions([]);
    navigate(`/products?search=${encodeURIComponent(text)}`);

    if (closeMobile) {
      setMenuOpen(false);
    }
  };

  // ==========================
  // ACCOUNT
  // ==========================
  const handleAccount = () => {
    const token = localStorage.getItem("token");
    navigate(token ? "/account" : "/login");
    setMenuOpen(false);
  };

  const closeMenu = () => {
    isSearchFocusedRef.current = false;
    setMenuOpen(false);
    setShowSuggestions(false);
  };

  return (
    <div className="navbar-wrapper">
      {/* ================= Top Announcement Strip ================= */}
      <div className="announcement-bar">
        <span>Free Delivery Above ₹999</span>
        <span className="announcement-dot" aria-hidden="true">•</span>
        <span>7-Day Easy Returns</span>
        <span
          className="announcement-dot announcement-hide-sm"
          aria-hidden="true"
        >
          •
        </span>
        <span className="announcement-hide-sm">Pan-India Shipping</span>
      </div>

      <header className="navbar">
        {/* ================= Logo ================= */}
        <Link to="/" className="logo" onClick={closeMenu}>
          <div className="logo-holder">
            <img src={logo} alt="ShopHeim Logo" className="logo-img" />
          </div>
          <span className="logo-text">ShopHeim</span>
        </Link>

        {/* ================= Desktop Navigation ================= */}
        <ul className="nav-links">
          <li>
            <Link
              to="/"
              className={isActiveLink("home") ? "active" : ""}
              onClick={closeMenu}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/products?gender=Men"
              className={isActiveLink("men") ? "active" : ""}
              onClick={closeMenu}
            >
              Men
            </Link>
          </li>
          <li>
            <Link
              to="/products?gender=Women"
              className={isActiveLink("women") ? "active" : ""}
              onClick={closeMenu}
            >
              Women
            </Link>
          </li>
          <li>
            <Link
              to="/products?trend=sports"
              className={isActiveLink("sports") ? "active" : ""}
              onClick={closeMenu}
            >
              Sports
            </Link>
          </li>
          <li>
            <Link
              to="/products"
              className={isActiveLink("shop") ? "active" : ""}
              onClick={closeMenu}
            >
              Shop
            </Link>
          </li>
        </ul>

        {/* ================= Right Side ================= */}
        <div className="navbar-right">
          {/* Desktop Search */}
          <div className="search-wrapper">
            <div className="search-box">
              <input
                type="text"
                placeholder='Try "men vest under 600"...'
                aria-label="Search products with natural language"
                title='Try natural language like "jockey vest for men under 600"'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => {
                  isSearchFocusedRef.current = true;
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                onBlur={() => {
                  isSearchFocusedRef.current = false;
                  setShowSuggestions(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  } else if (e.key === "Escape") {
                    setShowSuggestions(false);
                  }
                }}
              />

              {searchTerm && (
                <button
                  type="button"
                  className="search-clear-btn"
                  aria-label="Clear search"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClearSearch}
                >
                  <FaTimes />
                </button>
              )}

              <button
                type="button"
                className="search-btn"
                aria-label="Search products"
                onClick={handleSearch}
              >
                <FaSearch />
              </button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions">
                {suggestions.map((item, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuggestionSelect(item.text);
                    }}
                  >
                    <span>{item.text}</span>
                    <small>{item.type}</small>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account */}
          <button
            type="button"
            className="icon-btn"
            aria-label="Account"
            onClick={handleAccount}
          >
            <FaRegUser />
          </button>

          {/* Wishlist */}
          <button
            type="button"
            className="icon-btn cart-icon"
            aria-label="Wishlist"
            onClick={() => {
              navigate("/wishlist");
              closeMenu();
            }}
          >
            <FaRegHeart />
            {wishlistCount > 0 && (
              <span className="cart-badge">{wishlistCount}</span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            className="icon-btn cart-icon"
            aria-label="Shopping Cart"
            onClick={() => {
              navigate("/cart");
              closeMenu();
            }}
          >
            <FaShoppingCart />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </header>

      {/* ================= Mobile Menu ================= */}
      <div className={menuOpen ? "mobile-menu active" : "mobile-menu"}>
        <div className="mobile-search-wrapper">
          <div className="mobile-search">
            <input
              type="text"
              placeholder='Try "men vest under 600"...'
              aria-label="Search products with natural language"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => {
                isSearchFocusedRef.current = true;
                if (suggestions.length > 0) {
                  setShowSuggestions(true);
                }
              }}
              onBlur={() => {
                isSearchFocusedRef.current = false;
                setShowSuggestions(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                } else if (e.key === "Escape") {
                  setShowSuggestions(false);
                }
              }}
            />

            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClearSearch}
              >
                <FaTimes />
              </button>
            )}

            <button
              type="button"
              className="mobile-search-submit"
              aria-label="Search products"
              onClick={handleSearch}
            >
              <FaSearch />
            </button>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div className="search-suggestions">
              {suggestions.map((item, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionSelect(item.text, true);
                  }}
                >
                  <span>{item.text}</span>
                  <small>{item.type}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        <Link to="/" onClick={closeMenu}>Home</Link>
        <Link to="/products?gender=Men" onClick={closeMenu}>Men</Link>
        <Link to="/products?gender=Women" onClick={closeMenu}>Women</Link>
        <Link to="/products?trend=sports" onClick={closeMenu}>Sports</Link>
        <Link to="/products" onClick={closeMenu}>Shop</Link>
        <Link to="/about" onClick={closeMenu}>About</Link>
        <Link to="/contact" onClick={closeMenu}>Contact</Link>
        <Link to="/help" onClick={closeMenu}>Help</Link>

        <button
          type="button"
          className="mobile-account-btn"
          onClick={handleAccount}
        >
          <FaRegUser />
          <span>My Account</span>
        </button>
      </div>
    </div>
  );
}

export default Navbar;
