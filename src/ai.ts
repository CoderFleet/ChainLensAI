import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.AI_API_KEY });

export async function queryAI(prompt: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash",
    contents: prompt
  });
//   console.log("AI Response:", response);
  console.log("Full AI Response:", JSON.stringify(response, null, 2));
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
  return text || "No response";
}
