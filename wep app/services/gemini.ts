
import { GoogleGenAI } from "@google/genai";
import { UserProfile, CRSResult } from "../types";

export const getAIAnalysis = async (profile: UserProfile, result: CRSResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Analyze this Canadian Immigration (Express Entry) profile:
    - Age: ${profile.age}
    - Education: ${profile.education}
    - Marital Status: ${profile.maritalStatus}
    - English (CLB): L:${profile.english.listening}, R:${profile.english.reading}, W:${profile.english.writing}, S:${profile.english.speaking}
    - French (CLB): L:${profile.french.listening}, R:${profile.french.reading}, W:${profile.french.writing}, S:${profile.french.speaking}
    - Foreign Work Exp: ${profile.workForeign} years
    - Canada Work Exp: ${profile.workCanada} years
    - CRS Score: ${result.total}
    - Breakdown: Core(${result.breakdown.core}), Skill Transfer(${result.breakdown.skillTransferability}), Additional(${result.breakdown.additional})
    - PNP: ${profile.hasPNP}, Job Offer: ${profile.hasJobOffer}, Sibling in Canada: ${profile.hasSibling}

    Provide a concise, motivating, and strategic analysis. 
    1. Assess the likelihood of an Invitation to Apply (ITA) based on current 2024/2025 trends (where cutoffs are often 480-550+).
    2. Suggest specific ways to improve the score (e.g., retaking language tests, getting a PNP).
    3. Identify alternative pathways (e.g., specific Provincial streams like OINP or BC PNP).
    Format as Markdown with bold highlights.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "Could not generate analysis at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI counselor is currently busy. Please review your score manually against the IRCC website.";
  }
};
