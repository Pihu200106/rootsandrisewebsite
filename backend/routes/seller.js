const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const csv = require('fast-csv');

const productsFile = path.join(__dirname, "../data/products.csv");
const ordersFile = path.join(__dirname, "../data/orders.csv");

// Read CSV helper
const readCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const rows = [];
    if (!fs.existsSync(filePath)) return resolve(rows);
    fs.createReadStream(filePath)
      .pipe(csv.parse({ headers: true }))
      .on('error', err => reject(err))
      .on('data', row => rows.push(row))
      .on('end', () => resolve(rows));
  });
};

// Dashboard
router.get('/dashboard', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ msg: "Email required" });

  try {
    const products = await readCSV(productsFile);
    const orders = await readCSV(ordersFile);

    const sellerProducts = products.filter(p => p.email === email);
    const sellerOrders = orders.filter(o => o.sellerEmail === email);

    const totalSales = sellerOrders
      .filter(o => o.status === "Completed")
      .reduce((sum, o) => sum + Number(o.price), 0);

    const ordersCompleted = sellerOrders.filter(o => o.status === "Completed").length;
    const pendingOrders = sellerOrders.filter(o => o.status === "Pending").length;
    const productsListed = sellerProducts.length;

    res.json({
      totalSales,
      ordersCompleted,
      pendingOrders,
      productsListed,
      recentOrders: sellerOrders.slice(-5),
      sellerProducts
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
