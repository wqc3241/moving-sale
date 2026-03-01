import Anthropic from "@anthropic-ai/sdk";
import type { AIIdentifiedItem } from "@/types";

function getAnthropicClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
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
  const response = await getAnthropicClient().messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "url", url: imageUrl },
          },
          {
            type: "text",
            text: "Identify all sellable items in this photo. Return a JSON array.",
          },
        ],
      },
    ],
    system: SYSTEM_PROMPT,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  const raw = textBlock.text.trim();
  // Try to extract JSON array even if wrapped in markdown code blocks
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON array from response");
  }

  const items: AIIdentifiedItem[] = JSON.parse(jsonMatch[0]);
  return items;
}
