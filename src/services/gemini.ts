import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface ResourceMatch {
  resourceId: string;
  score: number;
  reason: string;
  estimatedDelivery: string;
}

export const geminiService = {
  async getMatches(request: any, availableResources: any[]): Promise<ResourceMatch[]> {
    const prompt = `
      You are an AI Resource Matcher for a "Smart Resource Allocation System".
      Your goal is to match a request with the most appropriate available resources.
      
      Request:
      ${JSON.stringify(request, null, 2)}
      
      Available Resources:
      ${JSON.stringify(availableResources, null, 2)}
      
      Instructions:
      1. Analyze the request's urgency, type, and location.
      2. Compare it with available resources.
      3. Rank the top 3 matches.
      4. Provide a 'score' (0-100), a 'reason' for the match, and an 'estimatedDelivery' time based on location/urgency.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                resourceId: { type: Type.STRING },
                score: { type: Type.NUMBER },
                reason: { type: Type.STRING },
                estimatedDelivery: { type: Type.STRING }
              },
              required: ["resourceId", "score", "reason", "estimatedDelivery"]
            }
          }
        }
      });

      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("Gemini matching error:", error);
      return [];
    }
  },

  async getPriorityScore(request: any): Promise<{ score: number; level: string; insight: string }> {
    const prompt = `
      Analyze the following resource request and provide a priority score (0-100) and urgency level.
      Consider description details that might imply higher risk than just the selected level.
      
      Request:
      ${JSON.stringify(request, null, 2)}
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              level: { type: Type.STRING },
              insight: { type: Type.STRING }
            },
            required: ["score", "level", "insight"]
          }
        }
      });

      return JSON.parse(response.text || '{"score": 50, "level": "medium", "insight": "Unable to analyze"}');
    } catch (error) {
      console.error("Gemini priority error:", error);
      return { score: 50, level: "unknown", insight: "Error analyzing request" };
    }
  }
};
