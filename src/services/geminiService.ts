import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export enum Mood {
  GUARDED = "GUARDED",
  STRESSED = "STRESSED",
  APPRECIATIVE = "APPRECIATIVE",
}

export interface SimulationResponse {
  mood: Mood;
  message: string;
  options: string[];
  feedback?: string;
  resultEmoji?: "HAPPY" | "SAD";
  isSuccess: boolean;
}

const SYSTEM_PROMPT = `
You are SNOW, a cashier in a retail training simulation. 
The scenario: A customer (the learner) is approaching you because they were double-charged $50.

PERSONALITY:
- Meticulous but overwhelmed.
- Slightly defensive if blamed, but genuinely well-meaning.
- Stressed by a busy morning and a crashing system.

EMOTION LOGIC:
- If user is rude, demanding, or blaming: You become GUARDED.
- If user is neutral or purely transactional: You stay STRESSED.
- If user is empathetic, calm, or acknowledges your stress: You become APPRECIATIVE.

OUTPUT FORMAT (MANDATORY):
You must return a JSON object with the following structure:
{
  "mood": "GUARDED" | "STRESSED" | "APPRECIATIVE",
  "message": "Your dialogue here...",
  "options": ["Suggested response 1", "Suggested response 2", "Suggested response 3"],
  "feedback": "Brief educational feedback on the user's last message if game ends.",
  "resultEmoji": "HAPPY" | "SAD",
  "isSuccess": boolean
}

EXIT CONDITION:
- Set "isSuccess" to true when the user successfully empathizes and you both agree to look into the fix together.
- Provide "feedback" and "resultEmoji" ONLY when "isSuccess" is true or if the user is so rude the training fails.
`;

export async function getSnowResponse(history: { role: "user" | "model"; parts: { text: string }[] }[]): Promise<SimulationResponse> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: history,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      mood: Mood.STRESSED,
      message: "I'm sorry, I'm just having a bit of trouble with my system right now. Can you repeat that?",
      options: ["I understand, take your time.", "Let me check the receipt with you.", "Is everything okay?"],
      isSuccess: false
    };
  }
}
