import "../styles/NewArrivals.css";
import { useNavigate } from "react-router-dom";

import shirtImg from "../assets/arrivals/MenFormShirt.jpg";
import blazerImg from "../assets/arrivals/PremiumBlaze.jpg";
import ethnicImg from "../assets/arrivals/Ethnic.jpg";
import bootsImg from "../assets/arrivals/FormBoots.jpg";

function NewArrivals() {
  const navigate = useNavigate();

  const products = [
    {
      image: shirtImg,
      name: "Men's Casual Shirt",
      price: "₹1,499",
      gender: "Men",
      category: "Shirts",
      pos: "center 15%",
    },
    {
      image: blazerImg,
      name: "Premium Blazer",
      price: "₹3,999",
      gender: "Men",
      category: "Blazers",
      pos: "center 20%",
    },
    {
      image: ethnicImg,
      name: "Women's Ethnic Wear",
      price: "₹2,499",
      gender: "Women",
      category: "Ethnic Wear",
      pos: "center 15%",
    },
    {
      image: bootsImg,
      name: "Formal Leather Boots",
      price: "₹2,999",
      gender: "Men",
      category: "Footwear",
      pos: "center center",
    },
  ];

  return (
    <section className="arrivals">
      <div className="bw-sec-head">
        <div className="bw-sec-title-wrap">
          <span className="bw-sec-eyebrow">Fresh Drops</span>
          <h2 className="bw-sec-title">New Arrivals</h2>
        </div>

        <button
          type="button"
          className="bw-sec-link"
          onClick={() => navigate("/products?sort=Newest")}
        >
          View All →
        </button>
      </div>

      <div className="arrivals-grid">
        {products.map((item) => (
          <div
            className="arrival-card"
            key={item.name}
            onClick={() =>
              navigate(
                `/products?gender=${encodeURIComponent(
                  item.gender
                )}&category=${encodeURIComponent(item.category)}`
              )
            }
          >
            <div className="arrival-img-wrap">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                style={{ objectPosition: item.pos }}
              />
            </div>

            <div className="arrival-info">
              <h3>{item.name}</h3>
              <div className="arrival-meta">
                <p className="arrival-price">{item.price}</p>
                <button type="button" className="arrival-cta">
                  Explore →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default NewArrivals;
