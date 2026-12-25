import "../styles/CategorySection.css";
import { useNavigate } from "react-router-dom";

import menImg from "../assets/category/men-category.jpg";
import womenImg from "../assets/category/women-category.jpg";
import boysImg from "../assets/category/boys-category.jpg";
import girlsImg from "../assets/category/girls-category.jpg";

function CategorySection() {
  const navigate = useNavigate();

  const categories = [
    { name: "Men", image: menImg, route: "/products?gender=Men" },
    { name: "Women", image: womenImg, route: "/products?gender=Women" },
    { name: "Boys", image: boysImg, route: "/products?gender=Boys" },
    { name: "Girls", image: girlsImg, route: "/products?gender=Girls" },
  ];

  return (
    <section className="categories">
      <div className="bw-sec-head">
        <div className="bw-sec-title-wrap">
          <span className="bw-sec-eyebrow">Curated Departments</span>
          <h2 className="bw-sec-title">Shop by Category</h2>
        </div>

        <button
          type="button"
          className="bw-sec-link"
          onClick={() => navigate("/products")}
        >
          Shop All →
        </button>
      </div>

      <div className="category-grid">
        {categories.map((item) => (
          <div
            key={item.name}
            className="category-card"
            onClick={() => navigate(item.route)}
          >
            <img src={item.image} alt={item.name} loading="lazy" />

            <div className="category-overlay">
              <h3>{item.name}</h3>
              <span className="category-cta">Explore →</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default CategorySection;
