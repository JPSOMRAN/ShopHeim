import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

import "../styles/Hero.css";

import CategorySection from "../components/CategorySection";
import NewArrivals from "../components/NewArrivals";
import TrendingSection from "../components/TrendingSection";
import BrandsSection from "../components/BrandsSection";
import WhyShopHeim from "../components/ShopHeim";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";

import menFormal from "../assets/hero/men-formal-banner.jpg";
import womenBanner from "../assets/hero/women-banner.jpg";
import casualBanner from "../assets/hero/casual-banner.jpg";
import festiveBanner from "../assets/hero/festive-banner.jpg";

const slides = [
  {
    image: womenBanner,
    tag: "New Arrivals",
    title: "Modern Women's Wear",
    subtitle: "Fresh styles starting at ₹999",
    button: "Shop Women",
    path: "/products?gender=Women",
  },
  {
    image: menFormal,
    tag: "Formal Collection",
    title: "Executive Elegance",
    subtitle: "Flat 15% OFF on tailored blazers",
    button: "Shop Formal",
    path: "/products?gender=Men&category=Blazers",
  },
  {
    image: casualBanner,
    tag: "Casual Edit",
    title: "Everyday Comfort",
    subtitle: "Curated wardrobe essentials",
    button: "Explore Now",
    path: "/products?trend=casual",
  },
  {
    image: festiveBanner,
    tag: "Festive Special",
    title: "Celebrate In Style",
    subtitle: "Up to 40% OFF ethnic wear",
    button: "Shop Festive",
    path: "/products?trend=ethnic",
  },
];

function Home() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  return (
    <>
      <section className="hero">
        <img
          key={current}
          src={slides[current].image}
          alt={slides[current].title}
          className="hero-image"
        />

        <button
          type="button"
          className="arrow left-arrow"
          onClick={prevSlide}
          aria-label="Previous Slide"
        >
          <FaChevronLeft />
        </button>

        <button
          type="button"
          className="arrow right-arrow"
          onClick={nextSlide}
          aria-label="Next Slide"
        >
          <FaChevronRight />
        </button>

        <div className="hero-content">
          <p>{slides[current].tag}</p>
          <h1>{slides[current].title}</h1>
          <h3>{slides[current].subtitle}</h3>
          <button
            type="button"
            onClick={() => navigate(slides[current].path)}
          >
            {slides[current].button}
          </button>
        </div>

        <div className="hero-dots">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              className={current === index ? "dot active-dot" : "dot"}
              onClick={() => setCurrent(index)}
            />
          ))}
        </div>
      </section>

      <CategorySection />
      <NewArrivals />
      <TrendingSection />
      <BrandsSection />
      <WhyShopHeim />
      <Newsletter />
      <Footer />
    </>
  );
}

export default Home;
