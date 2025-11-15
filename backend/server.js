const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cron = require("node-cron");
const path = require("path");
const dotenv = require("dotenv");
// Load backend-specific .env first (ensures Atlas connection if present)
dotenv.config({ path: path.join(__dirname, ".env") });
// Fallback to project root .env if any variables are missing
dotenv.config();

// Import your database connection
const connectDB = require("./config/db");
const { limiter } = require("./middleware/security");

const authRoutes = require("./routes/auth");
const apiRoutes = require("./routes");
const alertController = require("./controllers/alertController");

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting middleware for all API routes
app.use("/api", limiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api", apiRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Socket.io connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-brand", (brandId) => {
    socket.join(`brand-${brandId}`);
    console.log(`Socket ${socket.id} joined brand-${brandId}`);
  });

  socket.on("leave-brand", (brandId) => {
    socket.leave(`brand-${brandId}`);
    console.log(`Socket ${socket.id} left brand-${brandId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Make io accessible to controllers globally
global.io = io;
app.set("io", io);

// Function to start cron jobs
function startCronJobs() {
  // Cron job for periodic alert checking (every 5 minutes)
  cron.schedule("*/5 * * * *", async () => {
    console.log("Running alert check...");
    try {
      const Brand = require("./models/Brand");
      const brands = await Brand.find();

      for (const brand of brands) {
        await alertController.checkForAlerts(brand._id);
      }
    } catch (error) {
      console.error("Error in alert cron job:", error);
    }
  });

  // Optional: Scraper simulation (every 30 seconds) - for demo purposes
  if (process.env.ENABLE_DEMO_DATA === "true") {
    const { simulateMentions } = require("./services/scraperService");

    setInterval(async () => {
      try {
        const Brand = require("./models/Brand");
        const brands = await Brand.find();
        for (const brand of brands) {
          await simulateMentions(brand);
        }
      } catch (error) {
        console.error("Scraper error:", error);
      }
    }, 30000);
  }
}

// Initialize and start server
const startServer = async () => {
  try {
    // Connect to database using your db file
    await connectDB();

    // Start server after successful DB connection
    const PORT = process.env.PORT || 5000;
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      // Start cron jobs after server starts
      startCronJobs();
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Start the server
startServer();

// Error handling
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  httpServer.close(() => process.exit(1));
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  httpServer.close(() => {
    console.log("Process terminated");
    process.exit(0);
  });
});

module.exports = { app, io };
