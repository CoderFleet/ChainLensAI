import { ethers } from "ethers";
import dotenv from "dotenv";
import { processTransaction } from "./handlers";
import { getWatchedAddresses } from "./addresses";

dotenv.config();
const provider = new ethers.WebSocketProvider(process.env.RPC_URL!);

console.log("🚀 Blockscribe indexer started...");

provider.on("block", async (blockNumber) => {
  try {
    console.log("⛓ New block mined:", blockNumber);

    const block = await provider.getBlock(blockNumber);
    const watchedAddresses = await getWatchedAddresses();

    for (const txHash of block.transactions) {
      const tx = await provider.getTransaction(txHash);
      if (!tx) continue;

      const from = tx.from?.toLowerCase();
      const to = tx.to?.toLowerCase();

      if (watchedAddresses.includes(from) || watchedAddresses.includes(to)) {
        console.log(`🔹 Relevant tx found: ${tx.hash}`);
        await processTransaction(tx.hash);
      }
    }
  } catch (err) {
    console.error("Error processing block:", err);
  }
});
