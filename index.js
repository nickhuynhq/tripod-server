import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { rateLimit } from "express-rate-limit";

import postRoutes from "./routes/posts.js";
import userRoutes from "./routes/users.js";

// Treat every value in a query filter as a literal, so a request body like
// { "email": { "$ne": null } } can't change what a query matches.
mongoose.set("sanitizeFilter", true);

const app = express();

// Hosts like Heroku and Render sit behind one proxy; this lets the rate
// limiter see the real client IP.
app.set("trust proxy", 1);

// Images are stored as base64 strings, and a MongoDB document is capped at 16 MB.
app.use(express.json({ limit: "16mb" }));
app.use(express.urlencoded({ limit: "16mb", extended: true }));
app.use(cors());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/posts", postRoutes);
app.use("/user", authLimiter, userRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to the TriPod API");
});

const CONNECTION_URL = process.env.CONNECTION_URL;
const PORT = process.env.PORT || 5001;

if (!process.env.SECRET_KEY) {
  console.error("SECRET_KEY is not set");
  process.exit(1);
}

mongoose
  .connect(CONNECTION_URL)
  .then(() =>
    app.listen(PORT, () =>
      console.log(`Server Running on Port: http://localhost:${PORT}`)
    )
  )
  .catch((error) => console.log(`${error} did not connect`));
