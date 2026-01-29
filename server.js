const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const path = require("path");
const bcrypt = require("bcrypt");
const app = express();

/* ================= CORS ================= */
const corsOptions = {
  origin: ["http://127.0.0.1:5500", "http://localhost:5500", "http://localhost:3000"],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

/* ================= HOME ================= */
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/home.html"));
});

/* ================= MYSQL ================= */
require("dotenv").config();
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 3306
});

db.connect(err => {
  if (err) {
    console.error("MySQL connection failed:", err);
    return;
  }
  console.log("MySQL connected");

  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      contact VARCHAR(20) NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.query(createTableSQL, err => {
    if (err) console.error("Table error:", err);
    else console.log("Users table ready");
  });
});

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  const { username, email, contact, password } = req.body;

  try {
    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (username, email, contact, password) VALUES (?, ?, ?, ?)";

    db.query(
      sql,
      [username, email, contact, hashedPassword],
      (err) => {
        if (err) {
          console.error("Register error:", err);
          return res.json({
            success: false,
            message: err.sqlMessage
          });
        }

        res.json({
          success: true,
          message: "User registered successfully"
        });
      }
    );
  } catch (error) {
    res.status(500).json({ success: false });
  }
});
/* ================= LOGIN (FIXED) ================= */
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM users WHERE username = ?";

  db.query(sql, [username], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ success: false });
    }

    if (results.length === 0) {
      return res.json({
        success: false,
        message: "User not found"
      });
    }

    const user = results[0];

    if (user.password !== password) {
      return res.json({
        success: false,
        message: "Invalid password"
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        contact: user.contact
      }
    });
  });
});

/* ================= SERVER ================= */
app.listen(3000, () => {
  console.log("Server running on port 3000");
});

/* ================= ERROR HANDLER ================= */
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ message: "Internal server error" });
});

