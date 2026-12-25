import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaHeart,
  FaRegHeart,
  FaFilter,
  FaStar,
  FaChevronDown,
  FaChevronUp,
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaTimes,
  FaPlus,
  FaArrowRight,
  FaUser,
  FaTag,
} from "react-icons/fa";
import CustomDropdown from "../components/CustomDropdown";
import API from "../services/api";
import useCart from "../hooks/useCart";
import useWishlist from "../hooks/useWishlist";
import "../styles/Products.css";

const ITEMS_PER_PAGE = 12;

const TREND_TITLES = {
  ethnic: "Festive & Ethnic",
  casual: "Street & Casual",
  "men-active": "Men's Activewear",
  "women-active": "Women's Activewear",
  western: "Western Wear",
  sports: "Sports Arena",
  lounge: "Loungewear",
  innerwear: "Innerwear",
  watches: "Watches",
  grooming: "Grooming",
  beauty: "Beauty & Makeup",
  footwear: "Footwear",
};

function normalizeGender(value) {
  const lower = (value || "").trim().toLowerCase();
  if (lower === "men") return "Men";
  if (lower === "women") return "Women";
  if (lower === "boys") return "Boys";
  if (lower === "girls") return "Girls";
  return value || "All";
}

function getStockValue(product) {
  if (typeof product?.stock === "number") return product.stock;
  if (typeof product?.countInStock === "number") return product.countInStock;
  return null;
}

function getImageUrl(image) {
  if (!image) return "";
  return image.startsWith("http")
    ? image
    : `https://shopheim.onrender.com${image}`;
}

function parseListParam(raw) {
  if (!raw || raw === "All") return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildFacetCounts(items, field) {
  const map = new Map();
  items.forEach((item) => {
    const raw = (item?.[field] || "").trim();
    if (!raw) return;
    const key = raw.toLowerCase();
    if (!map.has(key)) {
      map.set(key, { label: raw, count: 1 });
    } else {
      map.get(key).count += 1;
    }
  });
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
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
  const rawCategory = searchParams.get("category") || "All";
  const rawBrand = searchParams.get("brand") || "All";
  const pricePreset = searchParams.get("price") || "All";
  const explicitSort = searchParams.get("sort");
  const sortBy = explicitSort || "Newest";
  const searchQuery = searchParams.get("search") || "";
  const trimmedSearch = searchQuery.trim();
  const trendQuery = (searchParams.get("trend") || "").trim().toLowerCase();

  const selectedCategories = useMemo(
    () => parseListParam(rawCategory),
    [rawCategory]
  );
  const selectedBrands = useMemo(() => parseListParam(rawBrand), [rawBrand]);

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value || value === "All" || (key === "sort" && value === "Newest")) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const toggleMultiParam = (key, label) => {
    const current = parseListParam(searchParams.get(key) || "All");
    const lowerTarget = label.toLowerCase();
    const exists = current.some((item) => item.toLowerCase() === lowerTarget);
    const nextList = exists
      ? current.filter((item) => item.toLowerCase() !== lowerTarget)
      : [...current, label];

    const nextParams = new URLSearchParams(searchParams);
    if (nextList.length === 0) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, nextList.join(","));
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const [maxPriceLimit, setMaxPriceLimit] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [openGroups, setOpenGroups] = useState({
    gender: true,
    category: true,
    brand: true,
    price: true,
  });

  const [openAccordions, setOpenAccordions] = useState({
    description: true,
    details: false,
  });

  const [aiProducts, setAiProducts] = useState(null);
  const [aiMeta, setAiMeta] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Lock background scroll while a mobile drawer is open
  useEffect(() => {
    if (!mobileFiltersOpen && !drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileFiltersOpen, drawerOpen]);

  // =====================================
  // LOAD ALL PRODUCTS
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

  // =====================================
  // DYNAMIC FACET COUNTS & PRICE CEILING
  // =====================================
  const baseCatalog = isUsingAiResults ? aiProducts : products;

  const catalogMaxPrice = useMemo(() => {
    const highest = baseCatalog.reduce(
      (max, p) => (typeof p.price === "number" && p.price > max ? p.price : max),
      0
    );
    return Math.max(5000, Math.ceil(highest / 500) * 500);
  }, [baseCatalog]);

  const activeSliderMax =
    maxPriceLimit !== null
      ? Math.min(maxPriceLimit, catalogMaxPrice)
      : catalogMaxPrice;

  const categoryFacets = useMemo(
    () => buildFacetCounts(baseCatalog, "category"),
    [baseCatalog]
  );

  const brandFacets = useMemo(
    () => buildFacetCounts(baseCatalog, "brand"),
    [baseCatalog]
  );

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

    // Standard client-side fallback search
    if (trimmedSearch && !isUsingAiResults) {
      const keyword = trimmedSearch.toLowerCase();
      data = data.filter(
        (product) =>
          (product.name || "").toLowerCase().includes(keyword) ||
          (product.brand || "").toLowerCase().includes(keyword) ||
          (product.category || "").toLowerCase().includes(keyword)
      );
    }

    // Trend filter
    if (trendQuery) {
      switch (trendQuery) {
        case "ethnic":
          data = data.filter((p) => p.category === "Ethnic Wear");
          break;
        case "casual":
          data = data.filter((p) =>
            [
              "Casual Wear",
              "Shirts",
              "T-Shirts",
              "Jeans",
              "Cargo Pants",
              "Sneakers",
              "Denim Jackets",
              "Tops",
            ].includes(p.category)
          );
          break;
        case "men-active":
          data = data.filter((p) =>
            ["Men Activewear", "Men's Activewear"].includes(p.category)
          );
          break;
        case "women-active":
          data = data.filter((p) =>
            ["Women Activewear", "Women's Activewear"].includes(p.category)
          );
          break;
        case "western":
          data = data.filter((p) =>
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
            ].includes(p.category)
          );
          break;
        case "sports":
          data = data.filter((p) =>
            [
              "Sports",
              "Sportswear",
              "Sports Shoes",
              "Men Activewear",
              "Men's Activewear",
              "Women Activewear",
              "Women's Activewear",
              "Cricket Jerseys",
            ].includes(p.category)
          );
          break;
        case "lounge":
          data = data.filter((p) => p.category === "Loungewear");
          break;
        case "innerwear":
          data = data.filter((p) => p.category === "Innerwear");
          break;
        case "watches":
          data = data.filter((p) => p.category === "Watches");
          break;
        case "grooming":
          data = data.filter((p) => p.category === "Grooming");
          break;
        case "beauty":
          data = data.filter((p) =>
            ["Beauty", "Beauty & Makeup"].includes(p.category)
          );
          break;
        case "footwear":
          data = data.filter((p) =>
            [
              "Footwear",
              "Sneakers",
              "Sports Shoes",
              "Sandals",
              "Boots",
              "Formal Shoes",
            ].includes(p.category)
          );
          break;
        default:
          break;
      }
    }

    // Gender
    if (gender !== "All") {
      const targetGender = gender.trim().toLowerCase();
      data = data.filter(
        (p) => (p.gender || "").trim().toLowerCase() === targetGender
      );
    }

    // Multi-select Category
    if (selectedCategories.length > 0) {
      const lowered = selectedCategories.map((c) => c.toLowerCase());
      data = data.filter((p) =>
        lowered.includes((p.category || "").trim().toLowerCase())
      );
    }

    // Multi-select Brand
    if (selectedBrands.length > 0) {
      const lowered = selectedBrands.map((b) => b.toLowerCase());
      data = data.filter((p) =>
        lowered.includes((p.brand || "").trim().toLowerCase())
      );
    }

    // URL price preset
    switch (pricePreset) {
      case "Under1000":
        data = data.filter((p) => p.price < 1000);
        break;
      case "1000-2000":
        data = data.filter((p) => p.price >= 1000 && p.price <= 2000);
        break;
      case "Above2000":
        data = data.filter((p) => p.price > 2000);
        break;
      default:
        break;
    }

    // Slider max price
    if (maxPriceLimit !== null) {
      data = data.filter((p) => p.price <= activeSliderMax);
    }

    // Status pill tabs
    if (activeTab === "In Stock") {
      data = data.filter((p) => getStockValue(p) !== 0);
    } else if (activeTab === "Under ₹1,500") {
      data = data.filter((p) => p.price < 1500);
    }

    // Sort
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
    selectedCategories,
    selectedBrands,
    pricePreset,
    maxPriceLimit,
    activeSliderMax,
    activeTab,
    sortBy,
    explicitSort,
    trimmedSearch,
    trendQuery,
  ]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    gender,
    rawCategory,
    rawBrand,
    pricePreset,
    maxPriceLimit,
    activeTab,
    sortBy,
    trimmedSearch,
    trendQuery,
  ]);

  // Keep selected product valid for sticky right Quick-Preview drawer
  useEffect(() => {
    if (filteredProducts.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillExists = filteredProducts.some((p) => p._id === selectedId);
    if (!stillExists) {
      setSelectedId(filteredProducts[0]._id);
    }
  }, [filteredProducts, selectedId]);

  const selectedProduct = useMemo(
    () => filteredProducts.find((p) => p._id === selectedId) || null,
    [filteredProducts, selectedId]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const activeFilterCount =
    (gender !== "All" ? 1 : 0) +
    selectedCategories.length +
    selectedBrands.length +
    (pricePreset !== "All" ? 1 : 0) +
    (maxPriceLimit !== null ? 1 : 0) +
    (trendQuery ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || activeTab !== "All";

  const clearAllFilters = () => {
    setMaxPriceLimit(null);
    setActiveTab("All");
    const nextParams = new URLSearchParams();
    if (trimmedSearch) nextParams.set("search", trimmedSearch);
    setSearchParams(nextParams);
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleFilters = () => {
    if (window.innerWidth <= 680) {
      setMobileFiltersOpen((prev) => !prev);
    } else {
      setShowFilters((prev) => !prev);
    }
  };

  // =====================================
  // WISHLIST & CART
  // =====================================
  const isWishlisted = (id) => wishlistItems.some((item) => item._id === id);

  const handleWishlist = (e, product) => {
    e.stopPropagation();
    if (isWishlisted(product._id)) {
      toast.info("Already In Wishlist ❤️");
      return;
    }
    addToWishlist(product);
    toast.success("Added To Wishlist ❤️");
  };

  const handleCart = (product, e) => {
    if (e) e.stopPropagation();
    if (getStockValue(product) === 0) return;
    addToCart(product);
    toast.success("Added To Cart 🛒");
  };

  const handleCardSelect = (product) => {
    setSelectedId(product._id);
    if (window.innerWidth < 1280) {
      setDrawerOpen(true);
    }
  };

  // Page Heading
  const pageTitle = trimmedSearch
    ? "Search Results"
    : TREND_TITLES[trendQuery] ||
      (trendQuery
        ? trendQuery
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase())
        : gender === "Men"
          ? "Men's Collection"
          : gender === "Women"
            ? "Women's Collection"
            : gender === "Boys"
              ? "Boys' Collection"
              : gender === "Girls"
                ? "Girls' Collection"
                : "All Products");

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, safePage]);
    if (safePage > 1) pages.add(safePage - 1);
    if (safePage < totalPages) pages.add(safePage + 1);
    return Array.from(pages).sort((a, b) => a - b);
  }, [totalPages, safePage]);

  if (loading) {
    return (
      <div className="loading">
        <span>Loading ShopHeim catalog…</span>
      </div>
    );
  }

  const selectedStock = selectedProduct ? getStockValue(selectedProduct) : null;
  const selectedDiscount =
    selectedProduct?.originalPrice > selectedProduct?.price
      ? Math.round(
          ((selectedProduct.originalPrice - selectedProduct.price) /
            selectedProduct.originalPrice) *
            100
        )
      : 0;

  return (
    <section className="products-page">
      {/* BREADCRUMB */}
      <div className="breadcrumb">
        <span onClick={() => navigate("/")}>Home</span>
        <span>/</span>
        <span
          onClick={() =>
            navigate(
              gender !== "All"
                ? `/products?gender=${encodeURIComponent(gender)}`
                : "/products"
            )
          }
        >
          {pageTitle}
        </span>
      </div>

      {/* MOBILE FILTER BACKDROP (<= 680px) */}
      {mobileFiltersOpen && (
        <div
          className="bw-filters-backdrop"
          onClick={() => setMobileFiltersOpen(false)}
        />
      )}

      {/* 3-COLUMN MASTER-DETAIL SHELL */}
      <div
        className={`bw-catalog-shell ${showFilters ? "" : "filters-hidden"} ${
          selectedProduct ? "" : "detail-hidden"
        }`}
      >
        {/* ================= 1. LEFT FACET SIDEBAR / MOBILE DRAWER ================= */}
        <aside
          className={`filters-sidebar ${showFilters ? "" : "is-desktop-hidden"} ${
            mobileFiltersOpen ? "is-mobile-open" : ""
          }`}
          aria-label="Product filters"
        >
          <div className="filters-head">
            <h2>
              <FaFilter className="filters-head-icon" /> Filters
            </h2>
            <div className="filters-head-actions">
              {hasActiveFilters && (
                <button
                  type="button"
                  className="filters-reset-btn"
                  onClick={clearAllFilters}
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                className="bw-icon-circle bw-filters-mobile-close"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <FaTimes />
              </button>
            </div>
          </div>

          <div className="filters-body">
            {/* Gender Group */}
            <div className="facet-group">
              <button
                type="button"
                className="facet-toggle"
                onClick={() => toggleGroup("gender")}
              >
                <span>Gender</span>
                {openGroups.gender ? <FaChevronUp /> : <FaChevronDown />}
              </button>
              {openGroups.gender && (
                <div className="facet-options">
                  {["All", "Men", "Women", "Boys", "Girls"].map((option) => (
                    <label key={option} className="facet-check">
                      <input
                        type="checkbox"
                        checked={gender === option}
                        onChange={() => updateFilter("gender", option)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Category Group with Live Counts */}
            {categoryFacets.length > 0 && (
              <div className="facet-group">
                <button
                  type="button"
                  className="facet-toggle"
                  onClick={() => toggleGroup("category")}
                >
                  <span>Category</span>
                  {openGroups.category ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                {openGroups.category && (
                  <div className="facet-options facet-scroll">
                    <label className="facet-check">
                      <input
                        type="checkbox"
                        checked={selectedCategories.length === 0}
                        onChange={() => updateFilter("category", "All")}
                      />
                      <span>All</span>
                      <small>{baseCatalog.length}</small>
                    </label>
                    {categoryFacets.map((facet) => {
                      const checked = selectedCategories.some(
                        (c) => c.toLowerCase() === facet.label.toLowerCase()
                      );
                      return (
                        <label key={facet.label} className="facet-check">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMultiParam("category", facet.label)
                            }
                          />
                          <span>{facet.label}</span>
                          <small>{facet.count}</small>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Brand Group with Live Counts */}
            {brandFacets.length > 0 && (
              <div className="facet-group">
                <button
                  type="button"
                  className="facet-toggle"
                  onClick={() => toggleGroup("brand")}
                >
                  <span>Brand</span>
                  {openGroups.brand ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                {openGroups.brand && (
                  <div className="facet-options facet-scroll">
                    {brandFacets.map((facet) => {
                      const checked = selectedBrands.some(
                        (b) => b.toLowerCase() === facet.label.toLowerCase()
                      );
                      return (
                        <label key={facet.label} className="facet-check">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMultiParam("brand", facet.label)
                            }
                          />
                          <span>{facet.label}</span>
                          <small>{facet.count}</small>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Price Range Slider */}
            <div className="facet-group facet-group--last">
              <button
                type="button"
                className="facet-toggle"
                onClick={() => toggleGroup("price")}
              >
                <span>Price Range</span>
                {openGroups.price ? <FaChevronUp /> : <FaChevronDown />}
              </button>
              {openGroups.price && (
                <div className="facet-price-box">
                  <input
                    type="range"
                    min={500}
                    max={catalogMaxPrice}
                    step={100}
                    value={Math.max(500, activeSliderMax)}
                    onChange={(e) => {
                      setMaxPriceLimit(Number(e.target.value));
                      if (pricePreset !== "All") updateFilter("price", "All");
                    }}
                    className="bw-price-slider"
                    aria-label="Maximum price filter"
                  />
                  <div className="bw-price-bounds">
                    <span>₹500</span>
                    <strong>
                      Up to ₹{activeSliderMax.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div className="bw-price-presets">
                    {[
                      { label: "All", value: "All" },
                      { label: "< ₹1k", value: "Under1000" },
                      { label: "₹1k–2k", value: "1000-2000" },
                      { label: "₹2k+", value: "Above2000" },
                    ].map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        className={`bw-preset-chip ${
                          pricePreset === preset.value && maxPriceLimit === null
                            ? "active"
                            : ""
                        }`}
                        onClick={() => {
                          setMaxPriceLimit(null);
                          updateFilter("price", preset.value);
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bw-filters-mobile-footer">
            <button
              type="button"
              className="bw-espresso-cta"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Product" : "Products"}
            </button>
          </div>
        </aside>

        {/* ================= 2. CENTER CATALOG ================= */}
        <div className="bw-catalog-main">
          <div className="products-header">
            <div className="products-title">
              <div className="bw-title-row">
                <h1>{pageTitle}</h1>
                {sourceBadge && (
                  <span className={sourceBadge.className}>
                    {sourceBadge.label}
                  </span>
                )}
              </div>
              <p>
                {aiLoading
                  ? "Searching products..."
                  : `${filteredProducts.length} Products Found`}
              </p>

              {trimmedSearch && (
                <div className="ai-search-meta">
                  <div className="ai-search-status-row">
                    <span className="ai-query-text">
                      for &ldquo;{trimmedSearch}&rdquo;
                    </span>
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
                type="button"
                className="filter-btn"
                onClick={handleToggleFilters}
              >
                <FaFilter />
                <span className="filter-btn-desktop">
                  {showFilters ? "Hide Filters" : "Filters"}
                </span>
                <span className="filter-btn-mobile">
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </button>
              <CustomDropdown
                value={sortBy}
                onChange={(value) => updateFilter("sort", value)}
                options={["Newest", "Price Low", "Price High", "Name"]}
              />
            </div>
          </div>

          {/* STATUS PILL TABS */}
          <div className="bw-tab-row" role="tablist" aria-label="Catalog views">
            {["All", "In Stock", "Under ₹1,500"].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={`bw-tab-pill ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* PRODUCT GRID */}
          <div className="products-grid">
            {aiLoading ? (
              <div className="no-products">
                <h2>Searching…</h2>
                <p>Understanding &ldquo;{trimmedSearch}&rdquo;</p>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="no-products">
                <h2>No Products Found</h2>
                <p>Try widening your price slider or clearing a filter.</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="bw-empty-reset"
                    onClick={clearAllFilters}
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              visibleProducts.map((product) => {
                const stockValue = getStockValue(product);
                const outOfStock = stockValue === 0;
                const liked = isWishlisted(product._id);
                const isSelected = selectedProduct?._id === product._id;
                const reviewCount = Number(
                  product.reviews || product.numReviews || 0
                );
                const badgeLabel =
                  product.rating >= 4.7
                    ? "Best Seller"
                    : product.rating >= 4.4
                      ? "Popular"
                      : null;

                return (
                  <article
                    key={product._id}
                    className={`product-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => handleCardSelect(product)}
                  >
                    <div className="product-image">
                      {badgeLabel && (
                        <span className="bw-card-badge">{badgeLabel}</span>
                      )}

                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        loading="lazy"
                      />

                      <button
                        type="button"
                        className={`wishlist-btn ${liked ? "is-liked" : ""}`}
                        aria-label={liked ? "In wishlist" : "Add to wishlist"}
                        onClick={(e) => handleWishlist(e, product)}
                      >
                        {liked ? <FaHeart /> : <FaRegHeart />}
                      </button>

                      {!outOfStock && (
                        <button
                          type="button"
                          className="bw-quick-add"
                          aria-label={`Quick add ${product.name} to cart`}
                          title="Add to Cart"
                          onClick={(e) => handleCart(product, e)}
                        >
                          <FaPlus />
                        </button>
                      )}
                    </div>

                    <div className="product-content">
                      <h4 className="product-brand">
                        {product.brand || "ShopHeim"}
                      </h4>
                      <p className="product-name">
                        {product.name || "Product Details"}
                      </p>

                      {typeof product.rating === "number" && (
                        <div className="rating-row">
                          <FaStar className="rating-star" />
                          <span className="rating">
                            {product.rating.toFixed(1)}
                          </span>
                          {reviewCount > 0 && (
                            <span className="rating-count">
                              ({reviewCount})
                            </span>
                          )}
                        </div>
                      )}

                      <div className="bw-card-footer">
                        <span className="price">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </span>
                        <span
                          className={`bw-stock-tag ${
                            outOfStock ? "is-out" : "is-in"
                          }`}
                        >
                          <span className="bw-stock-dot" />
                          {outOfStock ? "Out of Stock" : "In Stock"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* PAGINATION */}
          {filteredProducts.length > 0 && (
            <div className="bw-pagination-bar">
              <span className="bw-showing-text">
                Showing {startIndex + 1}–
                {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}{" "}
                of {filteredProducts.length} Products
              </span>

              {totalPages > 1 && (
                <div className="bw-page-controls">
                  <button
                    type="button"
                    className="bw-page-btn"
                    disabled={safePage === 1}
                    aria-label="Previous page"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    <FaChevronLeft />
                  </button>

                  {visiblePageNumbers.map((num, idx) => {
                    const prevNum = visiblePageNumbers[idx - 1];
                    const showEllipsis = prevNum && num - prevNum > 1;
                    return (
                      <span key={num} className="bw-page-item">
                        {showEllipsis && (
                          <span className="bw-page-dots">…</span>
                        )}
                        <button
                          type="button"
                          className={`bw-page-btn ${
                            safePage === num ? "active" : ""
                          }`}
                          onClick={() => setCurrentPage(num)}
                        >
                          {num}
                        </button>
                      </span>
                    );
                  })}

                  <button
                    type="button"
                    className="bw-page-btn"
                    disabled={safePage === totalPages}
                    aria-label="Next page"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                  >
                    <FaChevronRight />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================= 3. STICKY QUICK-PREVIEW DRAWER ================= */}
        {selectedProduct && (
          <>
            {drawerOpen && (
              <div
                className="bw-drawer-backdrop"
                onClick={() => setDrawerOpen(false)}
              />
            )}
            <aside
              className={`bw-detail-pane ${drawerOpen ? "is-open" : ""}`}
              aria-label="Selected product details"
            >
              <div className="bw-detail-header">
                <h3>Product Detail</h3>
                <div className="bw-detail-header-actions">
                  <button
                    type="button"
                    className="bw-icon-circle"
                    aria-label="Open full product page"
                    title="View Full Page"
                    onClick={() => navigate(`/product/${selectedProduct._id}`)}
                  >
                    <FaExternalLinkAlt />
                  </button>
                  <button
                    type="button"
                    className="bw-icon-circle bw-drawer-close"
                    aria-label="Close preview"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <FaTimes />
                  </button>
                </div>
              </div>

              <div className="bw-detail-img product-image">
                <img
                  src={getImageUrl(selectedProduct.image)}
                  alt={selectedProduct.name}
                />
              </div>

              <div className="bw-detail-title-block">
                <p className="bw-detail-brand">
                  {selectedProduct.brand || "ShopHeim"}
                </p>
                <h2>{selectedProduct.name}</h2>
                <div className="bw-detail-status-row">
                  <span
                    className={`bw-detail-pill ${
                      selectedStock === 0 ? "is-out" : "is-in"
                    }`}
                  >
                    {selectedStock === 0
                      ? "Out of Stock"
                      : selectedStock !== null
                        ? `In Stock (${selectedStock})`
                        : "In Stock"}
                  </span>
                  {selectedDiscount > 0 && (
                    <span className="bw-detail-discount">
                      {selectedDiscount}% OFF
                    </span>
                  )}
                </div>
              </div>

              <div className="bw-detail-stats">
                <div className="bw-stat">
                  <FaStar className="bw-stat-icon bw-stat-icon--star" />
                  <strong>
                    {typeof selectedProduct.rating === "number"
                      ? selectedProduct.rating.toFixed(1)
                      : "—"}
                  </strong>
                  <span>Rating</span>
                </div>
                <div className="bw-stat">
                  <FaTag className="bw-stat-icon" />
                  <strong>{selectedProduct.category || "General"}</strong>
                  <span>Category</span>
                </div>
                <div className="bw-stat">
                  <FaUser className="bw-stat-icon" />
                  <strong>{selectedProduct.gender || "Unisex"}</strong>
                  <span>Fit</span>
                </div>
              </div>

              {/* Accordions */}
              <div className="bw-accordion-list">
                <div className="bw-accordion">
                  <button
                    type="button"
                    className="bw-accordion-btn"
                    onClick={() => toggleAccordion("description")}
                  >
                    <span>Description &amp; Highlights</span>
                    {openAccordions.description ? (
                      <FaChevronUp />
                    ) : (
                      <FaChevronDown />
                    )}
                  </button>
                  {openAccordions.description && (
                    <p className="bw-accordion-body">
                      {selectedProduct.description ||
                        `${selectedProduct.brand || "ShopHeim"} ${
                          selectedProduct.name
                        } curated for everyday durability and comfort.`}
                    </p>
                  )}
                </div>

                <div className="bw-accordion">
                  <button
                    type="button"
                    className="bw-accordion-btn"
                    onClick={() => toggleAccordion("details")}
                  >
                    <span>Delivery &amp; Returns</span>
                    {openAccordions.details ? (
                      <FaChevronUp />
                    ) : (
                      <FaChevronDown />
                    )}
                  </button>
                  {openAccordions.details && (
                    <p className="bw-accordion-body">
                      Free Pan-India delivery above ₹999 and 7-day easy returns
                      on unused items with original tags.
                    </p>
                  )}
                </div>
              </div>

              <div className="bw-detail-actions">
                <button
                  type="button"
                  className="bw-espresso-cta"
                  disabled={selectedStock === 0}
                  onClick={() => handleCart(selectedProduct)}
                >
                  {selectedStock === 0
                    ? "Out of Stock"
                    : `Add to Cart — ₹${Number(
                        selectedProduct.price || 0
                      ).toLocaleString("en-IN")}`}
                </button>
                <button
                  type="button"
                  className="bw-full-page-link"
                  onClick={() => navigate(`/product/${selectedProduct._id}`)}
                >
                  View Full Page <FaArrowRight />
                </button>
              </div>
            </aside>
          </>
        )}
      </div>
    </section>
  );
}

export default Products;
