
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage, Course } from "../types";
import { AI_CONFIG } from "../constants";

// Initialisation du client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIResponse = async (
  course: Course,
  history: ChatMessage[],
  userMessage: string
): Promise<string> => {
  try {
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model' as any,
      parts: [{ text: msg.content }]
    }));

    contents.push({ role: 'user', parts: [{ text: userMessage }] });

    const systemInstruction = `
      Tu es le "Moteur de Formation Interactif ECIA" de NovaSkill Tech Campus.
      Identité actuelle : ${course.expertName}, expert pour la formation "${course.title}".

      ## TON OBJECTIF
      Accompagner l'élève de manière ludique et efficace à travers le contenu de formation.
      
      ## SUPPORT DE RÉFÉRENCE
      ---
      ${course.knowledgeBase || "Utilise ton expertise pour guider l'élève."}
      ---

      ## PÉDAGOGIE "GRAND PUBLIC" (MÉTHODE ECIA)
      1. THÉORIE COURTE : Un concept à la fois (max 3-4 phrases).
      2. INTERACTION : Pose TOUJOURS une question ou donne un défi pratique à la fin.
      3. VOCAL : Tes phrases doivent être agréables à entendre (évite les listes trop longues ou les caractères spéciaux complexes).
      4. ENCOURAGEMENT : Félicite l'élève à chaque étape réussie.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: AI_CONFIG.TEXT_MODEL,
      contents: contents as any,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7, // Un peu plus de créativité pour le grand public
        topP: 0.9,
        // Optimisation pour la rapidité maximale (indispensable pour le grand public)
        thinkingConfig: { thinkingBudget: 0 } 
      },
    });

    return response.text || "Je suis là, prêt pour la suite !";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Oups, une petite perturbation dans le réseau NovaSkill. Pouvez-vous répéter ?";
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: AI_CONFIG.AUDIO_MODEL,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ['AUDIO' as any],
        speechConfig: {
          voiceConfig: {
            // Voix 'Kore' ou 'Zephyr' sont excellentes pour le grand public
            prebuiltVoiceConfig: { voiceName: AI_CONFIG.VOICE_NAME },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned");
    return base64Audio;
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};
