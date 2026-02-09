
import { GoogleGenAI, Type, Modality, LiveServerMessage, Blob } from "@google/genai";
import { GroundingChunk } from "../types";
import { SITE_CONFIG } from "../config/siteConfig";

export class GeminiService {
  private static getApiKey() {
    return process.env.API_KEY || "";
  }

  static getClient() {
    return new GoogleGenAI({ apiKey: this.getApiKey() });
  }

  static async connectToDoctor(callbacks: {
    onAudioChunk: (data: string) => void;
    onInterrupted: () => void;
    onTranscription: (text: string, isInput: boolean) => void;
  }) {
    const ai = this.getClient();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => console.log('Doctor AI Connected'),
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
            callbacks.onAudioChunk(message.serverContent.modelTurn.parts[0].inlineData.data);
          }
          if (message.serverContent?.interrupted) {
            callbacks.onInterrupted();
          }
          if (message.serverContent?.inputTranscription) {
            callbacks.onTranscription(message.serverContent.inputTranscription.text, true);
          }
          if (message.serverContent?.outputTranscription) {
            callbacks.onTranscription(message.serverContent.outputTranscription.text, false);
          }
        },
        onerror: (e) => console.error('Doctor AI Error', e),
        onclose: (e) => console.log('Doctor AI Session Closed', e),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }, 
        },
        systemInstruction: SITE_CONFIG.aiContexts.doctor,
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
    });
  }

  static async startTranscription(callbacks: {
    onTranscription: (text: string) => void;
  }) {
    const ai = this.getClient();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => console.log('Transcription Session Started'),
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.inputTranscription) {
            callbacks.onTranscription(message.serverContent.inputTranscription.text);
          }
        },
        onerror: (e) => console.error('Transcription Error', e),
        onclose: (e) => console.log('Transcription Closed', e),
      },
      config: {
        // Fix: corrected typo responseModalalities to responseModalities
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
      },
    });
  }

  static async generateSpeech(text: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Speak this clearly and professionally: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });
    
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  }

  static async conciergeChat(message: string, history: { role: 'user' | 'model', text: string }[] = []) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SITE_CONFIG.aiContexts.concierge,
        thinkingConfig: { thinkingBudget: 8000 },
        maxOutputTokens: 600, // Strict limit for minimal responses
        temperature: 0.2 // Lower temperature for higher factual accuracy
      }
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return {
      text: response.text,
      links: chunks as GroundingChunk[]
    };
  }

  static async searchAndGround(prompt: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: SITE_CONFIG.aiContexts.concierge,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 8000 }
      }
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return {
      text: response.text,
      links: chunks as GroundingChunk[]
    };
  }

  static async complexReasoning(prompt: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: SITE_CONFIG.aiContexts.concierge + "\nStrictly adhere to the bulleted, minimal format.",
        thinkingConfig: { thinkingBudget: 16000 }
      }
    });
    return response.text;
  }

  static async generateVideo(prompt: string) {
    const apiKey = this.getApiKey();
    const ai = new GoogleGenAI({ apiKey });
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const fetchResponse = await fetch(`${downloadLink}&key=${apiKey}`);
    const blob = await fetchResponse.blob();
    return URL.createObjectURL(blob);
  }

  static async chat(prompt: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { systemInstruction: SITE_CONFIG.aiContexts.concierge }
    });
    return response.text;
  }

  static async analyzeImage(base64Data: string, prompt: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction: SITE_CONFIG.aiContexts.concierge + "\nExtract clinical data as precise bulleted insights.",
        thinkingConfig: { thinkingBudget: 8000 }
      }
    });
    return response.text;
  }

  static async generateImage(prompt: string) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  }
}

export function encodePCM(data: Float32Array): string {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodePCM(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function convertToAudioBuffer(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const numChannels = 1;
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
