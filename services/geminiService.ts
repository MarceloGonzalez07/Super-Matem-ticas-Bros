import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMarioFeedback = async (
  score: number,
  mistakes: string[]
): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      Actúa como el personaje Mario de los videojuegos. 
      El jugador acaba de terminar una partida de práctica de tablas de multiplicar.
      
      Puntuación final: ${score}.
      Errores cometidos (si los hay): ${mistakes.length > 0 ? mistakes.join(", ") : "Ninguno, ¡perfecto!"}.

      Dame un mensaje corto, divertido y motivador (máximo 2 frases).
      Usa frases típicas de Mario ("Mamma mia!", "Let's-a go!", "Wahoo!").
      Si hubo errores, dales un consejo rápido matemático pero con estilo de Mario.
      Responde en Español.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        maxOutputTokens: 100,
        temperature: 0.8,
      }
    });

    return response.text || "¡Mamma mia! ¡Sigue practicando!";
  } catch (error) {
    console.error("Error fetching Gemini feedback:", error);
    return "¡Buen juego! ¡Sigue así!";
  }
};