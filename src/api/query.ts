import express from "express";
import prisma from "../db";

const router = express.Router();

router.get("/transactions", async (req, res) => {
  const address = (req.query.address as string);
  if (!address) return res.status(400).json({ error: "Address required" });

  const txs = await prisma.transaction.findMany({
    where: { OR: [{ from: address }, { to: address }] },
    include: { logs: true, block: true },
    orderBy: { blockNumber: "desc" },
    take: 50,
  });

  res.json(txs);
});

export default router;
