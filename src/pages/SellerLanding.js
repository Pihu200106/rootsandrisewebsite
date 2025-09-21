import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import "./SellerLanding.css";
import logo from "../assets/logo.png";
import banner from "../assets/banner.jpg";

export default function SellerLanding({ user }) {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    totalSales: 0,
    ordersCompleted: 0,
    pendingOrders: 0,
    productsListed: 0,
    recentOrders: [],
  });

  const [products, setProducts] = useState([]);
  const [calcData, setCalcData] = useState({
    materialCost: "",
    laborHours: "",
    suggestedPrice: 0,
  });

  // ----------------- Fetch Dashboard -----------------
  useEffect(() => {
    if (user?.email) fetchDashboard();
  }, [user]);

  const fetchDashboard = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/seller/dashboard?email=${user.email}`
      );
      const data = await res.json();
      setDashboardData(data);
      if (data.sellerProducts) setProducts(data.sellerProducts);
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------- Add Product -----------------
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append("email", user.email);

    try {
      const res = await fetch("http://localhost:5000/api/seller/add-product", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      alert(data.msg || "Product added!");
      fetchDashboard();
      e.target.reset();
    } catch (err) {
      console.error(err);
      alert("Failed to add product");
    }
  };

  // ----------------- Fair Price Calculator -----------------
  const handlePriceCalc = () => {
    const material = parseFloat(calcData.materialCost) || 0;
    const labor = parseFloat(calcData.laborHours) || 0;
    const price = material + labor * 150; // ₹150 per labor hour
    setCalcData({ ...calcData, suggestedPrice: price.toFixed(2) });
  };

  return (
    <div className="seller-landing">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <img src={logo} alt="Logo" className="nav-logo" />
          <h2>Root & Rise</h2>
        </div>
        <div className="nav-right">
          <button
            className="logout-btn"
            onClick={() => navigate("/")}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Hero */}
      <header
        className="seller-hero"
        style={{ backgroundImage: `url(${banner})` }}
      >
        <div className="seller-overlay">
          <h1>Welcome, {user?.name} 🙏</h1>
          <p>Showcase your creations. Grow your business.</p>
        </div>
      </header>

      {/* Dashboard */}
      <section className="dashboard">
        <h2>Your Dashboard</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>₹{dashboardData.totalSales}</h3>
            <p>Total Sales</p>
          </div>
          <div className="stat-card">
            <h3>{dashboardData.ordersCompleted}</h3>
            <p>Orders Completed</p>
          </div>
          <div className="stat-card">
            <h3>{dashboardData.pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
          <div className="stat-card">
            <h3>{dashboardData.productsListed}</h3>
            <p>Products Listed</p>
          </div>
        </div>
      </section>

      {/* Add Product Form */}
      <section className="upload-section">
        <div className="upload-card">
          <h2>Add New Product</h2>
          <form className="upload-form" onSubmit={handleProductSubmit}>
            <label>Product Name</label>
            <input type="text" name="name" placeholder="Enter product name" required />

            <label>Price (₹)</label>
            <input type="number" name="price" placeholder="Enter price" required />

            <label>Description</label>
            <textarea name="description" placeholder="Enter description" rows="3" required />

            <label>Upload Image</label>
            <input type="file" name="image" accept="image/*" />

            <button type="submit">Upload Product</button>
          </form>

          {/* Fair Price Calculator */}
          <div className="price-calculator">
            <h3>Fair Price Calculator</h3>
            <input
              type="number"
              placeholder="Material Cost (₹)"
              value={calcData.materialCost}
              onChange={(e) => setCalcData({ ...calcData, materialCost: e.target.value })}
            />
            <input
              type="number"
              placeholder="Labor Hours"
              value={calcData.laborHours}
              onChange={(e) => setCalcData({ ...calcData, laborHours: e.target.value })}
            />
            <button onClick={handlePriceCalc}>Calculate Price</button>
            {calcData.suggestedPrice > 0 && <p>Suggested Price: ₹{calcData.suggestedPrice}</p>}
          </div>

          {/* Add Videos Button */}
          <button
            className="add-videos-btn"
            onClick={() => navigate("/add-videos")}
          >
            🎥 Add Videos to Teach
          </button>
        </div>
      </section>

      {/* Your Products */}
      <section className="your-products">
        <h2>Your Products</h2>
        {products.length > 0 ? (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                {product.imageUrl && (
                  <img
                    src={`http://localhost:5000${product.imageUrl}`}
                    alt={product.name}
                  />
                )}
                <h3>{product.name}</h3>
                <p>₹{product.price}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No products yet.</p>
        )}
      </section>

      {/* Recent Orders */}
      <section className="orders-section">
        <h2>Recent Orders</h2>
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Buyer</th>
              <th>Product</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {dashboardData.recentOrders.length > 0 ? (
              dashboardData.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.buyer}</td>
                  <td>{order.product}</td>
                  <td>{order.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Footer */}
      <footer className="seller-footer">
        🌸 Empowering Artisans | Celebrating Tradition 🌸
      </footer>
    </div>
  );
}
