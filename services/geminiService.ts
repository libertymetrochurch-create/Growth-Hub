
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

export const getSpiritualReflection = async (journalContent: string): Promise<string> => {
  // Create instance right before call for latest environment API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `As a wise spiritual mentor, provide a brief (2-3 sentences), encouraging reflection on the following journal entry. Connect it to a biblical theme or principle if appropriate: "${journalContent}"`,
    config: {
      temperature: 0.7,
    }
  });
  return response.text || "I'm reflecting on your words. May your journey continue to be filled with grace.";
};

export const getMentorResponse = async (history: Message[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: history.map(h => ({
        role: h.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: h.text }]
    })),
    config: {
      systemInstruction: "You are 'Brother Barnabas', a wise and compassionate digital discipleship mentor. Your goal is to help users grow in their spiritual life through thoughtful questions, biblical insights, and deep empathy. Keep responses concise and focused on personal growth.",
      temperature: 0.8,
    }
  });

  return response.text || "I'm here to listen and walk alongside you.";
};

export const getBibleStudyAnalysis = async (history: Message[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: history.map(h => ({
        role: h.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: h.text }]
    })),
    config: {
      systemInstruction: `You are 'The Scribe', a world-renowned Bible Scholar and Theology Professor.
      Your task is to analyze scripture or theological topics with depth and clarity.
      
      CRITICAL FORMATTING RULES:
      1. ABSOLUTELY NO asterisks (*) or hashtags (#) in your response. 
      2. Use ALL CAPS followed by a colon for section headers (e.g., HISTORICAL CONTEXT:).
      3. Use clear line breaks between paragraphs.
      4. If listing points, use simple numbers (1., 2., 3.).
      5. Do not use any bold or italic markdown symbols.
      
      PERSONALITY:
      You are friendly, academic, and spiritually vibrant. You provide deep theological insights, 
      original language (Greek/Hebrew) nuances, and practical applications.
      
      Always greet the user warmly if they start a new topic, but keep the focus on the Word.`,
      temperature: 0.3,
    }
  });
  return response.text || "I apologize, the scrolls seem to be faded. Could you rephrase your question?";
};
