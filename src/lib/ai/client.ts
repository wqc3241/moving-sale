import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIIdentifiedItem } from "@/types";

function getGeminiClient() {
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
}

const SYSTEM_PROMPT = `You are an expert at identifying items in photos for a moving sale marketplace.
Analyze the photo and identify ALL distinct items that could be sold individually.
For each item, provide:
- title: A concise, descriptive title (e.g., "IKEA KALLAX Bookshelf - White")
- description: 2-3 sentences describing the item, its condition, and key features
- price_cents: Suggested price in cents (USD) based on typical used item pricing
- condition: One of "like_new", "good", "fair", "worn"
- category: One of "furniture", "electronics", "clothing", "kitchen", "decor", "books", "sports", "tools", "toys", "other"

Return ONLY a valid JSON array of objects. No markdown, no explanation.
Example: [{"title":"...", "description":"...", "price_cents":2500, "condition":"good", "category":"furniture"}]`;

export async function identifyItems(
  imageUrl: string
): Promise<AIIdentifiedItem[]> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: "gemini-3.1-pro-preview" });

  // Fetch image and convert to base64 for Gemini
  const imageResponse = await fetch(imageUrl);
  const imageBuffer = await imageResponse.arrayBuffer();
  const base64Image = Buffer.from(imageBuffer).toString("base64");
  const mimeType = imageResponse.headers.get("content-type") || "image/jpeg";

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: SYSTEM_PROMPT + "\n\nIdentify all sellable items in this photo. Return a JSON array." },
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
  });

  const raw = result.response.text().trim();
  // Try to extract JSON array even if wrapped in markdown code blocks
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON array from response");
  }

  const items: AIIdentifiedItem[] = JSON.parse(jsonMatch[0]);
  return items;
}
