import express from "express";
import dotenv from "dotenv";
import queryRouter from "./api/query";
import { addWatchedAddress } from "./addresses";
import { queryAddressAI } from "./queryAI";
// import { log } from "console";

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

app.post("/api/query-ai", async (req, res) => {
  const { address, question } = req.body;
  if (!address || !question) return res.status(400).json({ error: "address and question required" });

  try {
    const answer = await queryAddressAI(address, question);
    console.log("AI Answer:", answer);
    res.json({ answer });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Query endpoints
app.use("/api/query", queryRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`🚀 API server running on http://localhost:${port}`));
