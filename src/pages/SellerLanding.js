import React, { useEffect, useState } from "react";
import "./SellerLanding.css";
import logo from "../assets/logo.png";
import banner from "../assets/banner.jpg";

export default function SellerLanding({ user }) {
  // user = { email: "...", name: "..." } from login

  const [dashboardData, setDashboardData] = useState({
    totalSales: 0,
    ordersCompleted: 0,
    pendingOrders: 0,
    productsListed: 0,
    recentOrders: [],
  });

  const [products, setProducts] = useState([]);

  // ----------------- FETCH DATA -----------------
  useEffect(() => {
    if (user?.email) {
      fetchDashboard();
    }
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

  return (
    <div className="seller-landing">
      <nav className="navbar">
        <div className="nav-left">
          <img src={logo} alt="Logo" />
          <h2>Root & Rise</h2>
        </div>
        <div className="nav-right">
          <button
            className="logout-btn"
            onClick={() => window.location.reload()}
          >
            Logout
          </button>
        </div>
      </nav>

      <header
        className="seller-hero"
        style={{ backgroundImage: `url(${banner})` }}
      >
        <div className="seller-overlay">
          <h1>Welcome, {user?.name} 🙏</h1>
          <p>Showcase your creations. Grow your business.</p>
        </div>
      </header>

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
    </div>
  );
}
