import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const { cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    const fetchWishlistIds = async () => {
      const token = localStorage.getItem("shopkartToken");
      if (!token) return;

      try {
        const response = await axios.get(
          "http://localhost:5000/api/wishlist",
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const ids = (response.data.wishlist || []).map(
          (product) => product._id
        );
        setWishlistIds(ids);
      } catch (error) {
        console.log("Wishlist fetch error:", error);
      }
    };

    fetchWishlistIds();
  }, []);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopkartUser")) || null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("shopkartToken");
    localStorage.removeItem("shopkartUser");
    setUser(null);
    alert("Logout successful!");
    navigate("/");
  };

  useEffect(() => {
    const syncUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("shopkartUser")) || null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("storage", syncUser);
    window.addEventListener("focus", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products"
        );
        setProducts(response.data.products || []);
      } catch (err) {
        console.error(err);
        setError("Products load nahi ho paaye.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const addToWishlist = async (productId) => {
    const token = localStorage.getItem("shopkartToken");

    if (!token) {
      alert("Please login first!");
      navigate("/login");
      return;
    }

    try {
      if (wishlistIds.includes(productId)) {
        await axios.delete(
          `http://localhost:5000/api/wishlist/remove/${productId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        setWishlistIds((prev) =>
          prev.filter((id) => id !== productId)
        );
        alert("Product removed from Wishlist!");
      } else {
        await axios.post(
          "http://localhost:5000/api/wishlist/add",
          { productId },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        setWishlistIds((prev) => [...prev, productId]);
        alert("Product added to Wishlist!");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong!");
    }
  };

  const categories = [
    {
      name: "Mobile",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
    },
    {
      name: "Laptop",
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500"
    },
    {
      name: "Shoes",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
      name: "Watch",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
      name: "Fashion",
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500"
    }
  ];

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchText) ||
      (product.brand || "").toLowerCase().includes(searchText) ||
      (product.category || "").toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "All" ||
      product.category?.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const isSearching = search.trim() !== "";
  const isFilteringCategory = selectedCategory !== "All";
  const showFilteredProducts = isSearching || isFilteringCategory;

  const scrollToProducts = () => {
    setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 150);
  };

  const openCategory = (category) => {
    setSelectedCategory(category);
    setSearch("");
    scrollToProducts();
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ProductCard = ({ product }) => {
    const image =
      product.images?.[0]?.url ||
      "https://placehold.co/500x400?text=ShopKart";

    const discount =
      product.originalPrice > product.price
        ? Math.round(
            ((product.originalPrice - product.price) /
              product.originalPrice) * 100
          )
        : 0;

    return (
      <div className="col-6 col-md-4 col-lg-3">
        <div className="sk-product-card h-100">
          <div className="sk-product-image">
            <img src={image} alt={product.name} />

            {discount > 0 && (
              <span className="sk-discount">{discount}% OFF</span>
            )}

            <button
              type="button"
              onClick={() => addToWishlist(product._id)}
              title={
                wishlistIds.includes(product._id)
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"
              }
              aria-label="Toggle Wishlist"
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "none",
                background: "#fff",
                color: "#e63946",
                fontSize: "23px",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
              }}
            >
              {wishlistIds.includes(product._id) ? "❤️" : "♡"}
            </button>
          </div>

          <div className="sk-product-info">
            <small className="sk-product-brand">
              {product.brand || product.category}
            </small>

            <h6>{product.name}</h6>

            <div className="sk-product-price">
              <strong>
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </strong>

              {product.originalPrice > product.price && (
                <del>
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </del>
              )}
            </div>

            <button
              className="sk-view-button"
              onClick={() => navigate(`/product/${product._id}`)}
            >
              VIEW PRODUCT
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="shopkart-home">
      <div className="sk-topbar">
        <div className="container d-flex justify-content-between align-items-center">
          <small>
            ⚡ Big Mega Sale &nbsp; | &nbsp;
            Up to 70% OFF &nbsp; | &nbsp;
            Free Delivery on Orders Above ₹499
          </small>

          <small className="d-none d-md-block">
            ☎ Customer Care &nbsp; | &nbsp; Track Order &nbsp; | &nbsp; Help
          </small>
        </div>
      </div>

      <div className="sk-sticky-shell">
        <header className="sk-header">
          <div className="container">
            <div className="sk-header-main">
              <Link to="/" className="sk-logo">
                <span className="sk-logo-icon">🛍️</span>
                ShopKart
              </Link>

              <div className="sk-search">
                <span>⌕</span>

                <input
                  type="search"
                  placeholder="Search for products, brands and more..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSelectedCategory("All");
                  }}
                />

                {search && (
                  <button onClick={clearFilters}>✕</button>
                )}
              </div>

              <div className="sk-header-actions">
                {user ? (
                  <>
                    <Link to="/account" className="sk-header-action">
                      <span>♙</span>
                      <small>Hello, {user.name}</small>
                    </Link>

                    <Link to="/account" className="sk-header-action">
                      <span>👤</span>
                      <small>My Account</small>
                    </Link>

                    <button
                      className="sk-header-action"
                      onClick={handleLogout}
                    >
                      <span>↪</span>
                      <small>Logout</small>
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="sk-header-action">
                      <span>♙</span>
                      <small>Login</small>
                    </Link>

                    <Link to="/signup" className="sk-header-action">
                      <span>✚</span>
                      <small>Create Account</small>
                    </Link>
                  </>
                )}

                <Link to="/wishlist" className="sk-header-action">
                  <span>♡</span>
                  <small>Wishlist</small>
                </Link>

                {/* MY ORDERS BUTTON */}
                <Link to="/myorders" className="sk-header-action">
                  <span>📦</span>
                  <small>My Orders</small>
                </Link>

                <Link to="/cart" className="sk-header-action">
                  <span>🛒</span>
                  <small>Cart ({cartCount})</small>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <nav className="sk-category-nav">
          <div className="container">
            <div className="sk-category-menu">
              <button
                className="sk-all-category"
                onClick={() => openCategory("All")}
              >
                ☰ &nbsp; All Categories
              </button>

              <Link to="/" className="sk-nav-link active">
                Home
              </Link>

              {categories.map((category) => (
                <button
                  key={category.name}
                  className={`sk-nav-link ${
                    selectedCategory === category.name ? "selected" : ""
                  }`}
                  onClick={() => openCategory(category.name)}
                >
                  {category.name}
                </button>
              ))}

              <a href="#deals" className="sk-nav-link">
                Deals <span className="sk-hot">HOT</span>
              </a>
            </div>
          </div>
        </nav>
      </div>

      {showFilteredProducts && (
        <section className="container sk-results-section" id="products">
          <div className="sk-section-heading">
            <div>
              <h2>
                {isSearching ? "Search Results" : `${selectedCategory} Products`}
              </h2>
              <p>{filteredProducts.length} products found</p>
            </div>

            <button className="sk-clear-button" onClick={clearFilters}>
              Clear Filters ✕
            </button>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
            </div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : (
            <div className="row g-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}

              {filteredProducts.length === 0 && (
                <div className="col-12 text-center py-5">
                  <h4>No Products Found!</h4>
                  <p className="text-muted">Please try another search.</p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {!showFilteredProducts && (
        <>
          <section className="container sk-hero-wrapper">
            <div className="sk-hero">
              <div className="sk-hero-content">
                <span className="sk-hero-label">MEGA ELECTRONICS SALE</span>
                <h1>Up to 70% OFF</h1>
                <p>On Mobiles, Laptops, Smartwatches & More</p>

                <div className="sk-hero-benefits">
                  <span>🚚 Free Delivery</span>
                  <span>🛡️ Secure Payment</span>
                  <span>↻ Easy Returns</span>
                </div>

                <a href="#deals" className="sk-hero-button">
                  Shop Now →
                </a>
              </div>

              <div className="sk-hero-image">
                <img
                  src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000"
                  alt="ShopKart Electronics"
                />
              </div>
            </div>
          </section>

          <section className="container sk-benefits">
            <div className="sk-benefit-item">
              <span className="sk-benefit-icon purple">✧</span>
              <div><strong>Top Brands</strong><small>Trusted Collections</small></div>
            </div>

            <div className="sk-benefit-item">
              <span className="sk-benefit-icon green">🚚</span>
              <div><strong>Free Delivery</strong><small>On Orders Above ₹499</small></div>
            </div>

            <div className="sk-benefit-item">
              <span className="sk-benefit-icon blue">🛡</span>
              <div><strong>Secure Payment</strong><small>Safe & Secure</small></div>
            </div>

            <div className="sk-benefit-item">
              <span className="sk-benefit-icon orange">↻</span>
              <div><strong>Easy Returns</strong><small>7-Day Return Policy</small></div>
            </div>
          </section>

          <section className="container sk-category-section" id="categories">
            <div className="sk-section-heading">
              <div>
                <h2>Shop by Category</h2>
                <p>Explore our popular collections</p>
              </div>

              <button className="sk-view-all" onClick={() => openCategory("All")}>
                View All Products →
              </button>
            </div>

            <div className="sk-category-grid">
              {categories.map((category) => (
                <button
                  className="sk-category-card"
                  key={category.name}
                  onClick={() => openCategory(category.name)}
                >
                  <img src={category.image} alt={category.name} />
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="container sk-deals-section" id="deals">
            <div className="sk-deals-layout">
              <div className="sk-deals-intro">
                <h2>🔥 Trending Deals</h2>
                <p>Limited Time Offers on Top Products</p>
                <div className="sk-deal-timer">⏰ Special shopping offers</div>
                <button
                  onClick={() => openCategory("All")}
                  className="sk-deals-button"
                >
                  View All Products →
                </button>
              </div>

              {loading ? (
                <div className="text-center p-4">
                  <div className="spinner-border text-primary"></div>
                </div>
              ) : error ? (
                <p>{error}</p>
              ) : (
                <div className="sk-deal-products">
                  {products.slice(0, 4).map((product) => (
                    <div className="sk-deal-card" key={product._id}>
                      <span className="sk-deal-tag">
                        {product.originalPrice > product.price
                          ? `${Math.round(
                              ((product.originalPrice - product.price) /
                                product.originalPrice) * 100
                            )}% OFF`
                          : "DEAL"}
                      </span>

                      <img
                        src={product.images?.[0]?.url || "https://placehold.co/300x250?text=ShopKart"}
                        alt={product.name}
                        onClick={() => navigate(`/product/${product._id}`)}
                      />

                      <h6>{product.name}</h6>
                      <div className="sk-deal-price">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </div>

                      <button
                        onClick={() => navigate(`/product/${product._id}`)}
                        aria-label="View product"
                      >
                        🛒
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="container sk-all-products" id="products">
            <div className="sk-section-heading">
              <div>
                <h2>Popular Products</h2>
                <p>Discover products you will love</p>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p>Loading products...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : (
              <div className="row g-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <footer className="sk-footer">
        <div className="container text-center">
          <h2>ShopKart<span>.</span></h2>
          <p>Your one-stop online shopping destination.</p>

          <div className="sk-footer-links">
            <a href="#categories">Categories</a>
            <a href="#products">Shop</a>
            <Link to="/cart">My Cart</Link>
            <Link to="/wishlist">My Wishlist</Link>
            <Link to="/myorders">My Orders</Link>
          </div>

          <hr />

          <small>
            © {new Date().getFullYear()} ShopKart. All Rights Reserved.
          </small>
        </div>
      </footer>
    </div>
  );
}

export default Home;
