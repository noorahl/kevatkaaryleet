import express from "express";
import router from "./index.js";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { errorHandler } from "./middlewares/error-handlers.js";

const hostname = "127.0.0.1";
const port = 3000;
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicPath = path.resolve(__dirname, "../public");

/**
 * Serves static files from the public directory.
 */
app.use(express.static(publicPath));

// for order testing, allows to send orders from localhost
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  process.env.FRONTEND_URL,
].filter(Boolean);

/**
 * Configures Cross-Origin Resource Sharing (CORS).
 */
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

/**
 * Parses incoming JSON requests.
 */
app.use(express.json());

/**
 * Routes all API requests beginning with /api/v1.
 */
app.use("/api/v1", router);

/**
 * React Router fallback.
 * Serves index.html for frontend routes.
 */
app.get("/{*splat}", (req, res, next) => {
  res.sendFile(path.join(publicPath, "index.html"), (err) => {
    if (err) next(err);
  });
});

/**
 * Error handling middleware.
 */
app.use(errorHandler);

/**
 * Starts the HTTP server.
 */
app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
