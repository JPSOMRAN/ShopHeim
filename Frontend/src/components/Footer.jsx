import { Link } from "react-router-dom";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h2>ShopHeim</h2>
          <p>
            Curated fashion and everyday essentials for modern living across
            India.
          </p>
        </div>

        <div>
          <h3>Categories</h3>
          <ul>
            <li>
              <Link to="/products?gender=Men">Men</Link>
            </li>
            <li>
              <Link to="/products?gender=Women">Women</Link>
            </li>
            <li>
              <Link to="/products?gender=Boys">Boys</Link>
            </li>
            <li>
              <Link to="/products?gender=Girls">Girls</Link>
            </li>
            <li>
              <Link to="/products?trend=sports">Sports</Link>
            </li>
            <li>
              <Link to="/products">All Products</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>Customer Care</h3>
          <ul>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/help">Help &amp; FAQ</Link>
            </li>
            <li>
              <Link to="/orders">Track Order</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>Follow Us</h3>
          <ul>
            <li>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
            <li>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Twitter / X
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 ShopHeim. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;
