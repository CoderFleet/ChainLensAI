import prisma from "./db";
import { queryAI } from "./ai";

export async function queryAddressAI(address: string, question: string) {
  const normalized = address;

  const txs = await prisma.transaction.findMany({
    where: {
      OR: [
        { from: normalized },
        { to: normalized }
      ]
    },
    include: { logs: true, block: true },
    orderBy: { blockNumber: "desc" },
    take: 50
  });

//   const txSummary = txs.map(tx => ({
//     hash: tx.hash,
//     from: tx.from,
//     to: tx.to,
//     value: tx.value,
//   }));

const txSummary = txs.map(tx => ({
  hash: tx.hash,
  from: tx.from,
  to: tx.to,
  value: tx.value,
  gasPrice: tx.gasPrice,
  gasUsed: tx.gasUsed,
  nonce: tx.nonce,
  status: tx.status,
  input: tx.input,
  block: {
    number: tx.block.number,
    timestamp: tx.block.timestamp,
    miner: tx.block.miner,
    gasUsed: tx.block.gasUsed,
    gasLimit: tx.block.gasLimit
  },
  logs: tx.logs.map(log => ({
    address: log.address,
    topics: log.topics,
    data: log.data,
    logIndex: log.logIndex
  }))
}));

  const prompt = `
You are an expert blockchain analyst AI. 
You are given structured transaction and block data in JSON format for a specific address. 
Your job is to answer user questions accurately using this data, summarizing or reasoning when needed.

Instructions:
1. Provide concise, clear answers in natural language.
2. Refer to ETH values in human-readable form (e.g., 1.5 ETH).
3. Indicate if data is insufficient to answer fully.
4. Highlight important patterns or anomalies if relevant.
5. Only use information from the JSON provided; do not hallucinate.

Data:
${JSON.stringify(txSummary, null, 2)}

Question:
"${question}"

Answer:
`;
  console.log("AI Prompt:", prompt);
  const answer = await queryAI(prompt);
  return answer;
}
