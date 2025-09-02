const express = require("express");
const session = require("express-session");
const passport = require("passport");
const compression = require('compression');
const runScheduler = require("./utils/schedular");

require("./service/authService"); // Your Passport Google strategy config
const apiRoutes = require("./routes.config"); // Your API routes
const cors = require('cors');
const app = express();
const port = 5000;
// Cors origin which enables from all origins

// Enable compression for all responses
app.use(compression());
app.use(express.json());
runScheduler(); 


// Middleware to parse JSON requests
app.use(express.json());

// CORS config
app.use(cors({
  origin: "http://localhost:5173", // your frontend URL
  credentials: true
}));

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
