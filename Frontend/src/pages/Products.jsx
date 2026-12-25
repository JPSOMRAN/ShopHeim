import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHeart, FaFilter, FaStar } from "react-icons/fa";
import CustomDropdown from "../components/CustomDropdown";
import API from "../services/api";
import useCart from "../hooks/useCart";
import useWishlist from "../hooks/useWishlist";
import "../styles/Products.css";

function normalizeGender(value) {
  const lower = (value || "").trim().toLowerCase();
  if (lower === "men") return "Men";
  if (lower === "women") return "Women";
  return value || "All";
}

function Products() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist } = useWishlist();

  // =====================================
  // URL PARAMETERS (Single Source of Truth)
  // =====================================
  const gender = normalizeGender(searchParams.get("gender") || "All");
  const category = searchParams.get("category") || "All";
  const brand = searchParams.get("brand") || "All";
  const price = searchParams.get("price") || "All";
  const explicitSort = searchParams.get("sort");
  const sortBy = explicitSort || "Newest";
  const searchQuery = searchParams.get("search") || "";
  const trimmedSearch = searchQuery.trim();
  const trendQuery = searchParams.get("trend") || "";

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value || value === "All" || (key === "sort" && value === "Newest")) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const clearSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("search");
    setSearchParams(nextParams);
  };

  // =====================================
  // STATES
  // =====================================
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const [aiProducts, setAiProducts] = useState(null);
  const [aiMeta, setAiMeta] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // =====================================
  // LOAD ALL PRODUCTS (for browsing & fallback)
  // =====================================
  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const { data } = await API.get("/products");
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log(error);
        toast.error("Failed To Load Products");
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  // =====================================
  // AI SEARCH (POST /api/products/ai-search)
  // =====================================
  useEffect(() => {
    if (!trimmedSearch) {
      setAiProducts(null);
      setAiMeta(null);
      setAiError("");
      setAiLoading(false);
      return;
    }

    let cancelled = false;

    async function runAiSearch() {
      try {
        setAiLoading(true);
        setAiError("");
        setAiProducts(null);
        setAiMeta(null);

        const { data } = await API.post("/products/ai-search", {
          query: trimmedSearch,
        });

        if (cancelled) return;

        if (data?.success && Array.isArray(data.products)) {
          setAiProducts(data.products);
          setAiMeta({
            source: data.source || "fallback",
            filters: data.filters || {},
            query: trimmedSearch,
          });
        } else {
          setAiError("Showing standard search results.");
        }
      } catch (error) {
        if (cancelled) return;
        console.error("AI search error:", error);
        if (error?.response?.status === 429) {
          setAiError("Too many AI searches — showing standard search.");
          toast.info("Rate limit reached. Showing standard search.");
        } else {
          setAiError("AI search unavailable — showing standard search.");
        }
      } finally {
        if (!cancelled) {
          setAiLoading(false);
        }
      }
    }

    runAiSearch();

    return () => {
      cancelled = true;
    };
  }, [trimmedSearch]);

  const isUsingAiResults = Boolean(trimmedSearch && aiProducts !== null);

  const parsedFilterChips = useMemo(() => {
    const f = aiMeta?.filters;
    if (!f) return [];
    const chips = [];
    if (f.gender) chips.push(`Gender: ${f.gender}`);
    if (f.category) chips.push(`Category: ${f.category}`);
    if (f.brand) chips.push(`Brand: ${f.brand}`);
    if (f.minPrice && f.maxPrice) {
      chips.push(`₹${f.minPrice}–₹${f.maxPrice}`);
    } else if (f.minPrice) {
      chips.push(`Above ₹${f.minPrice}`);
    } else if (f.maxPrice) {
      chips.push(`Under ₹${f.maxPrice}`);
    }
    if (f.sort && f.sort !== "Newest") chips.push(`Sort: ${f.sort}`);
    if (f.keywords) chips.push(`Keywords: ${f.keywords}`);
    return chips;
  }, [aiMeta]);

  const sourceBadge = aiMeta
    ? aiMeta.source === "ai"
      ? { label: "AI Parsed", className: "ai-badge ai-badge--ai" }
      : aiMeta.source === "cache"
        ? { label: "Cached Result", className: "ai-badge ai-badge--cache" }
        : { label: "Standard Search", className: "ai-badge ai-badge--fallback" }
    : null;

  // =====================================
  // FILTER + SORT
  // =====================================
  const filteredProducts = useMemo(() => {
    let data = isUsingAiResults ? [...aiProducts] : [...products];

    // STANDARD CLIENT-SIDE SEARCH (only when AI search did not return results)
    if (trimmedSearch && !isUsingAiResults) {
      const keyword = trimmedSearch.toLowerCase();
      data = data.filter(
        (product) =>
          (product.name || "").toLowerCase().includes(keyword) ||
          (product.brand || "").toLowerCase().includes(keyword) ||
          (product.category || "").toLowerCase().includes(keyword)
      );
    }

    // TREND FILTER
    if (trendQuery) {
      switch (trendQuery) {
        case "ethnic":
          data = data.filter((product) => product.category === "Ethnic Wear");
          break;
        case "casual":
          data = data.filter((product) =>
            [
              "Casual Wear",
              "Shirts",
              "T-Shirts",
              "Jeans",
              "Cargo Pants",
              "Sneakers",
              "Denim Jackets",
              "Tops",
            ].includes(product.category)
          );
          break;
        case "men-active":
          data = data.filter((product) =>
            ["Men Activewear", "Men's Activewear"].includes(product.category)
          );
          break;
        case "women-active":
          data = data.filter((product) =>
            ["Women Activewear", "Women's Activewear"].includes(product.category)
          );
          break;
        case "western":
          data = data.filter((product) =>
            [
              "Western Wear",
              "Blazers",
              "Formal Shirts",
              "Formal Pants",
              "Waistcoats",
              "Denim Jackets",
              "Jackets",
              "Skirts",
              "Tops",
            ].includes(product.category)
          );
          break;
        case "sports":
          data = data.filter((product) =>
            [
              "Sports",
              "Sportswear",
              "Sports Shoes",
              "Men Activewear",
              "Men's Activewear",
              "Women Activewear",
              "Women's Activewear",
              "Cricket Jerseys",
            ].includes(product.category)
          );
          break;
        case "lounge":
          data = data.filter((product) => product.category === "Loungewear");
          break;
        case "innerwear":
          data = data.filter((product) => product.category === "Innerwear");
          break;
        case "watches":
          data = data.filter((product) => product.category === "Watches");
          break;
        case "grooming":
          data = data.filter((product) => product.category === "Grooming");
          break;
        case "beauty":
          data = data.filter((product) =>
            ["Beauty", "Beauty & Makeup"].includes(product.category)
          );
          break;
        case "footwear":
          data = data.filter((product) =>
            [
              "Footwear",
              "Sneakers",
              "Sports Shoes",
              "Sandals",
              "Boots",
              "Formal Shoes",
            ].includes(product.category)
          );
          break;
        default:
          break;
      }
    }

    // GENDER (case-insensitive + trimmed)
    if (gender !== "All") {
      const targetGender = gender.trim().toLowerCase();
      data = data.filter(
        (product) => (product.gender || "").trim().toLowerCase() === targetGender
      );
    }

    // CATEGORY (case-insensitive + trimmed)
    if (category !== "All") {
      const targetCategory = category.trim().toLowerCase();
      data = data.filter(
        (product) =>
          (product.category || "").trim().toLowerCase() === targetCategory
      );
    }

    // BRAND (case-insensitive + trimmed)
    if (brand !== "All") {
      const targetBrand = brand.trim().toLowerCase();
      data = data.filter(
        (product) => (product.brand || "").trim().toLowerCase() === targetBrand
      );
    }

    // PRICE
    switch (price) {
      case "Under1000":
        data = data.filter((product) => product.price < 1000);
        break;
      case "1000-2000":
        data = data.filter(
          (product) => product.price >= 1000 && product.price <= 2000
        );
        break;
      case "Above2000":
        data = data.filter((product) => product.price > 2000);
        break;
      default:
        break;
    }

    // SORT (preserve backend AI sort unless user explicitly picks a sort dropdown)
    if (!isUsingAiResults || explicitSort) {
      switch (sortBy) {
        case "Price Low":
          data.sort((a, b) => a.price - b.price);
          break;
        case "Price High":
          data.sort((a, b) => b.price - a.price);
          break;
        case "Name":
          data.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
          break;
        case "Newest":
          data.sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          break;
        default:
          break;
      }
    }

    return data;
  }, [
    products,
    aiProducts,
    isUsingAiResults,
    gender,
    category,
    brand,
    price,
    sortBy,
    explicitSort,
    trimmedSearch,
    trendQuery,
  ]);

  // =====================================
  // WISHLIST
  // =====================================
  const handleWishlist = (product) => {
    const exists = wishlistItems.find((item) => item._id === product._id);
    if (exists) {
      toast.info("Already In Wishlist ❤️");
      return;
    }
    addToWishlist(product);
    toast.success("Added To Wishlist ❤️");
  };

  // =====================================
  // CART
  // =====================================
  const handleCart = (product) => {
    addToCart(product);
    toast.success("Added To Cart 🛒");
  };

  if (loading) {
    return <div className="loading">Loading Products...</div>;
  }

  return (
    <section className="products-page">
      {/* BREADCRUMB */}
      <div className="breadcrumb">
        <span style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
          Home
        </span>
        <span>/</span>
        <span
          style={{ cursor: "pointer" }}
          onClick={() =>
            navigate(
              gender !== "All"
                ? `/products?gender=${encodeURIComponent(gender)}`
                : "/products"
            )
          }
        >
          {gender !== "All" ? gender : "Products"}
        </span>
      </div>

      {/* PAGE HEADER */}
      <div className="products-header">
        <div className="products-title">
          <h1>
            {trimmedSearch
              ? "Search Results"
              : trendQuery
                ? trendQuery
                    .replace("-", " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase())
                : gender === "Men"
                  ? "Men"
                  : gender === "Women"
                    ? "Women"
                    : "All Products"}
          </h1>
          <p>
            {aiLoading
              ? "Searching products..."
              : `${filteredProducts.length} Products Found`}
          </p>

          {trimmedSearch && (
            <div className="ai-search-meta">
              <div className="ai-search-status-row">
                {sourceBadge && (
                  <span className={sourceBadge.className}>
                    {sourceBadge.label}
                  </span>
                )}
                <span className="ai-query-text">for &ldquo;{trimmedSearch}&rdquo;</span>
                <button
                  type="button"
                  className="ai-clear-btn"
                  onClick={clearSearch}
                >
                  Clear ×
                </button>
              </div>

              {parsedFilterChips.length > 0 && (
                <div className="ai-filter-chips">
                  {parsedFilterChips.map((chip) => (
                    <span key={chip} className="ai-filter-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              )}

              {aiError && <p className="ai-search-note">{aiError}</p>}
            </div>
          )}
        </div>

        <div className="header-right">
          <button
            className="filter-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FaFilter /> Filters
          </button>
          <CustomDropdown
            value={sortBy}
            onChange={(value) => updateFilter("sort", value)}
            options={["Newest", "Price Low", "Price High", "Name"]}
          />
        </div>
      </div>

      {/* LAYOUT STRUCTURE */}
      <div className="products-layout">
        {showFilters && (
          <aside className="filters-sidebar">
            <h2>Filters</h2>
            <CustomDropdown
              label="Gender"
              value={gender}
              onChange={(value) => updateFilter("gender", value)}
              options={["All", "Men", "Women"]}
            />
            <CustomDropdown
              label="Category"
              value={category}
              onChange={(value) => updateFilter("category", value)}
              options={[
                "All",
                "Ethnic Wear",
                "Casual Wear",
                "Men's Activewear",
                "Women's Activewear",
                "Western Wear",
                "Sports",
                "Loungewear",
                "Innerwear",
                "Watches",
                "Grooming",
                "Beauty & Makeup",
                "Footwear",
                "Shirts",
                "T-Shirts",
                "Jeans",
                "Cargo Pants",
                "Blazers",
                "Sneakers",
                "Sports Shoes",
                "Formal Shoes",
                "Boots",
                "Sandals",
                "Denim Jackets",
                "Formal Pants",
                "Tops",
                "Men Activewear",
                "Women Activewear",
                "Cricket Jerseys",
                "Beauty",
              ]}
            />
            <CustomDropdown
              label="Brand"
              value={brand}
              onChange={(value) => updateFilter("brand", value)}
              options={[
                "All",
                "Nike",
                "Adidas",
                "Puma",
                "Levis",
                "HM",
                "ZARA",
                "Van Heusen",
                "Louis Philippe",
                "Casio",
                "Titan",
                "Fossil",
                "Woodland",
                "Manyavar",
                "House Of Pataudi",
              ]}
            />
            <CustomDropdown
              label="Price"
              value={price}
              onChange={(value) => updateFilter("price", value)}
              options={["All", "Under1000", "1000-2000", "Above2000"]}
            />
          </aside>
        )}

        <div className="products-grid">
          {aiLoading ? (
            <div className="no-products">
              <h2>Searching...</h2>
              <p>Understanding &ldquo;{trimmedSearch}&rdquo;</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="no-products">
              <h2>No Products Found 😕</h2>
              <p>Try changing your filters or search.</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div key={product._id} className="product-card">
                <div className="product-image">
                  <img
                    src={
                      product.image
                        ? product.image.startsWith("http")
                          ? product.image
                          : `https://shopheim.onrender.com${product.image}`
                        : ""
                    }
                    alt={product.name}
                    onClick={() => navigate(`/product/${product._id}`)}
                  />
                  <button
                    className="wishlist-btn"
                    onClick={() => handleWishlist(product)}
                  >
                    <FaHeart />
                  </button>
                </div>

                <div className="product-content">
                  <h4 className="product-brand">{product.brand || "Brand"}</h4>
                  <p className="product-name">
                    {product.name || "Product Details"}
                  </p>

                  <div className="rating-row">
                    <span className="rating">{product.rating || 4.4}</span>
                    <FaStar className="rating-star" />
                    <span className="rating-count">
                      ({product.reviews || "1.2k"})
                    </span>
                  </div>

                  <div className="price-row">
                    <span className="price">₹{product.price}</span>
                  </div>

                  <div className="discount-row">
                    <span className="old-price">
                      ₹{Math.round(product.price * 1.7)}
                    </span>
                    <span className="discount">
                      {Math.round(
                        ((product.price * 1.7 - product.price) /
                          (product.price * 1.7)) *
                          100
                      )}
                      % OFF
                    </span>
                  </div>

                  <div className="product-buttons">
                    <button
                      className="products-details-btn"
                      onClick={() => navigate(`/product/${product._id}`)}
                    >
                      View
                    </button>
                    <button
                      className="products-cart-btn"
                      onClick={() => handleCart(product)}
                      disabled={product.stock === 0}
                    >
                      {product.stock > 0 ? "Add to Cart" : "Out Of Stock"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default Products;
