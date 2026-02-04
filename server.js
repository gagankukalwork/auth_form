const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const { Pool } = require("pg");
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files (HTML + CSS)
app.use(express.static(path.join(__dirname)));

// PostgreSQL connection
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "myapp",
  password: "itsME@001212",  // tumhara password
  port: 5432,
});

// GET route for combined auth page
app.get("/auth", (req, res) => {
  res.sendFile(path.join(__dirname, "auth.html"));
});

// POST route for signup
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (username, password) VALUES ($1, $2)",
      [username, hashedPassword]
    );
    res.send("✅ User registered successfully!");
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Error registering user");
  }
});

// POST route for login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
    if (result.rows.length > 0) {
      const user = result.rows[0];
      const match = await bcrypt.compare(password, user.password);
      if (match) {
        res.send("🎉 Login successful!");
      } else {
        res.send("❌ Invalid credentials");
      }
    } else {
      res.send("❌ User not found");
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Error logging in");
  }
});

// Default route
app.get("/", (req, res) => {
  res.redirect("/auth");
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000/auth"));