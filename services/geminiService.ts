import { GoogleGenAI, Modality } from "@google/genai";
import { playAudio, stopAudio } from "./audioUtils";

const apiKey = process.env.API_KEY || '';
// In a real app, we check if key exists, but per instructions we assume valid env.
const ai = new GoogleGenAI({ apiKey });

// Cache TTS to avoid re-generating common phrases
const ttsCache: Record<string, string> = {};

// Track the current active speech request ID to cancel stale ones
let activeSpeechId = 0;

export const stopSpeaking = () => {
  activeSpeechId++; // Incrementing invalidates any pending 'speak' promises waiting on network
  stopAudio();
};

export const speak = async (text: string, force: boolean = false): Promise<void> => {
  // force = stop current and play new
  if (force) stopSpeaking();

  const mySpeechId = activeSpeechId;

  // If in cache, play immediately
  if (ttsCache[text]) {
    // Check if we were cancelled while checking cache (unlikely but safe)
    if (mySpeechId !== activeSpeechId) return;
    await playAudio(ttsCache[text]);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is usually a good warm voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    // CRITICAL: Check if we were cancelled during the network request
    if (mySpeechId !== activeSpeechId) {
        return; 
    }

    if (base64Audio) {
      ttsCache[text] = base64Audio;
      await playAudio(base64Audio);
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
};

export const generateCharacterImage = async (prompt: string): Promise<string | null> => {
  try {
    const refinedPrompt = `Children's book illustration, cute, flat vector style, colorful, white background. ${prompt}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: refinedPrompt }],
      },
    });

    // Check parts for image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
};

export const generateCharacterDescription = async (): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "5-6 yaşındaki bir çocuk için 1 adet eğlenceli, kısa, hayali karakter fikri söyle. Sadece karakteri tarif et. Örnek: 'Uçan pembe bir fil'.",
        });
        return response.text || "Şapkalı sevimli bir kedi";
    } catch (e) {
        return "Uzaylı bir tavşan";
    }
}