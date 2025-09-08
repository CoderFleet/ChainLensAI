import prisma from "./db";
import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();
if(!process.env.RPC_URL) {
  throw new Error("RPC_URL not set in environment variables");
}
const provider = new ethers.WebSocketProvider(process.env.RPC_URL!);

export async function processTransaction(txHash: string) {
  const tx = await provider.getTransaction(txHash);
  if (!tx) return;
  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt) return;
  const block = await provider.getBlock(tx.blockNumber!);
  if (!block) return;
  await prisma.block.upsert({
    where: { number: block.number },
    update: {},
    create: {
      number: block.number,
      hash: block.hash,
      parentHash: block.parentHash,
      timestamp: new Date(block.timestamp * 1000),
      miner: block.miner,
      gasUsed: block.gasUsed.toString(),
      gasLimit: block.gasLimit.toString(),
    },
  });

  const inputData = (tx as any).input ?? (tx as any).data ?? null;

  await prisma.transaction.upsert({
    where: { hash: tx.hash },
    update: {},
    create: {
      hash: tx.hash,
      blockNumber: tx.blockNumber!,
      from: tx.from,
      to: tx.to,
      value: tx.value?.toString() || "0",
      gasPrice: tx.gasPrice?.toString() || "0",
      gasUsed: receipt.gasUsed.toString(),
      nonce: tx.nonce,
      status: receipt.status === 1,
      input: inputData,
    },
  });

  for (const log of receipt.logs) {
    const l = log as any;
    await prisma.log.upsert({
      where: { id: `${tx.hash}-${l.logIndex}` },
      update: {},
      create: {
        id: `${tx.hash}-${l.logIndex}`,
        transactionHash: tx.hash,
        address: l.address,
        topics: l.topics,
        data: l.data,
        logIndex: l.logIndex,
      },
    });
  }

  console.log(`✅ Indexed transaction ${tx.hash}`);
}
