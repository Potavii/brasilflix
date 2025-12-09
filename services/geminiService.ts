import { GoogleGenAI } from "@google/genai";

const getGeminiKey = () => {
  let key = '';
  // Try CRA
  if (typeof process !== 'undefined' && process.env) {
    if (process.env.REACT_APP_GEMINI_API_KEY) key = process.env.REACT_APP_GEMINI_API_KEY;
    if (process.env.GEMINI_API_KEY) key = process.env.GEMINI_API_KEY; 
  }
  // Try Vite
  // @ts-ignore
  if (!key && typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) {
     // @ts-ignore
     key = import.meta.env.VITE_GEMINI_API_KEY;
  }
  
  // FALLBACK MANUAL (Plano B)
  if (!key) {
    key = "AIzaSyALEhoH3ftTI0Yze7z-xUng9MUHkcPecCU"; 
  }
  
  return key;
};

let ai: GoogleGenAI | null = null;

const getAI = () => {
  const apiKey = getGeminiKey();

  if (!ai && apiKey) {
    ai = new GoogleGenAI({ apiKey: apiKey });
  }
  return ai;
};

export const geminiService = {
  /**
   * Generates a creative description for a movie based on its title and keywords.
   */
  generateDescription: async (title: string, genre: string): Promise<string> => {
    const client = getAI();
    if (!client) return "Erro: Chave de API do Gemini não configurada.";

    try {
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Escreva uma sinopse curta e instigante estilo Netflix (máximo 2 frases) para um filme brasileiro chamado "${title}" do gênero "${genre}".`,
      });
      return response.text.trim();
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Falha ao gerar descrição via IA.";
    }
  },

  /**
   * Chat bot for the Watch Page.
   */
  askAboutMovie: async (question: string, movieContext: { title: string, description: string }): Promise<string> => {
    const client = getAI();
    if (!client) return "Não consigo responder agora (API Key ausente).";

    try {
      const prompt = `
        Você é um assistente cinéfilo especialista em cinema brasileiro. 
        O usuário está assistindo: "${movieContext.title}".
        Descrição: "${movieContext.description}".
        
        Pergunta do usuário: "${question}"
        
        Responda de forma breve, entusiástica e em Português do Brasil. Evite spoilers graves.
      `;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text.trim();
    } catch (error) {
      console.error("Gemini Chat Error:", error);
      return "Desculpe, tive um problema ao conectar com a IA.";
    }
  }
};