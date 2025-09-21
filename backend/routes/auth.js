const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const csv = require('fast-csv');

const usersFilePath = path.join(__dirname, "../data/users.csv");

// Helper to read CSV
const readUsers = () => {
  return new Promise((resolve, reject) => {
    const users = [];
    if (!fs.existsSync(usersFilePath)) return resolve(users);

    fs.createReadStream(usersFilePath)
      .pipe(csv.parse({ headers: true }))
      .on('error', err => reject(err))
      .on('data', row => users.push(row))
      .on('end', () => resolve(users));
  });
};

// Helper to write CSV
const writeUser = (user) => {
  return new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(usersFilePath, { flags: 'a' });
    csv.write([user], { headers: !fs.existsSync(usersFilePath) }).pipe(ws)
      .on('finish', () => resolve())
      .on('error', err => reject(err));
  });
};

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Fill all fields" });

    const users = await readUsers();
    if (users.find(u => u.email === email)) return res.status(400).json({ msg: "User exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now().toString(), name, email, password: hashedPassword };
    await writeUser(newUser);

    const token = jwt.sign({ email: newUser.email }, "secret123", { expiresIn: '1d' });
    res.json({ token, user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Fill all fields" });

    const users = await readUsers();
    const user = users.find(u => u.email === email);
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ email: user.email }, "secret123", { expiresIn: '1d' });
    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
