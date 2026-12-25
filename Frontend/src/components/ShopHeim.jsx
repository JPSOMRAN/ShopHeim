import { FaAward, FaTruck, FaLock, FaUndo } from "react-icons/fa";
import "../styles/ShopHeim.css";

function WhyShopHeim() {
  const features = [
    {
      icon: <FaAward />,
      title: "Premium Quality",
      desc: "Curated fashion from trusted brands.",
    },
    {
      icon: <FaTruck />,
      title: "Fast Delivery",
      desc: "Quick shipping across India.",
    },
    {
      icon: <FaLock />,
      title: "Secure Payments",
      desc: "100% protected checkout.",
    },
    {
      icon: <FaUndo />,
      title: "Easy Returns",
      desc: "Hassle-free 7-day exchanges.",
    },
  ];

  return (
    <section className="why-shopheim">
      <div className="bw-sec-head">
        <div className="bw-sec-title-wrap">
          <span className="bw-sec-eyebrow">The ShopHeim Promise</span>
          <h2 className="bw-sec-title">Why ShopHeim</h2>
        </div>
      </div>

      <div className="why-grid">
        {features.map((item) => (
          <div className="why-card" key={item.title}>
            <div className="why-icon">{item.icon}</div>
            <div className="why-text">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WhyShopHeim;
