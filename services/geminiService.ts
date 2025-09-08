import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("Gemini API key not found in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateTournamentName = async (gameName: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 5 creative and exciting tournament names for a "${gameName}" competition.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            names: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    if (result && Array.isArray(result.names)) {
        return result.names;
    }
    
    return [];

  } catch (error) {
    console.error("Error generating tournament name:", error);
    // Fallback to generic names on error
    return [`${gameName} Showdown`, `${gameName} Arena Clash`, `${gameName} Masters`];
  }
};
