import express from "express";
import dotenv from "dotenv";
import queryRouter from "./api/query";
import { addWatchedAddress } from "./addresses";

dotenv.config();

const app = express();
app.use(express.json());

// Add dynamic addresses
app.post("/api/watch", async (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: "Address required" });
  await addWatchedAddress(address);
  res.json({ success: true });
});

// Query endpoints
app.use("/api/query", queryRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`🚀 API server running on http://localhost:${port}`));
