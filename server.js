const express = require("express");
const session = require("express-session");
const passport = require("passport");
const compression = require('compression');
require("./service/authService"); // Your Passport Google strategy config
const apiRoutes = require("./routes.config"); // Your API routes

const app = express();
const port = 3000;

// Enable compression for all responses
app.use(compression());

// Middleware to parse JSON requests
app.use(express.json());

// Setup session (required by Passport for OAuth)
app.use(
  session({
    secret: "your-secret-key", // Use env var in production!
    resave: false,
    saveUninitialized: true,
  })
);

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// API Routes (including Google OAuth routes)
app.use("/api", apiRoutes); // FIXED: changed from app.get to app.use

// Test route
app.get("/", (req, res) => {
  res.send("Hello, Express with Google OAuth!");
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
