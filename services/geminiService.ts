import { GoogleGenAI, Content, Type, Modality } from "@google/genai";
import { AIContext, QuizQuestion } from "../types";

export class GeminiService {
  private chatHistory: Content[] = [];
  private localClient: GoogleGenAI | null = null;

  constructor() {
    this.initLocalClient();
  }

  private initLocalClient() {
    // Guideline: The API key must be obtained exclusively from the environment variable process.env.API_KEY.
    let key = '';
    
    // Check Process env
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      key = process.env.API_KEY;
    }

    if (key) {
      console.log("GeminiService: Initialized in Client-Side Mode");
      this.localClient = new GoogleGenAI({ apiKey: key });
    } else {
      console.log("GeminiService: Initialized in Serverless Proxy Mode");
    }
  }

  resetChat() {
    this.chatHistory = [];
  }

  setHistory(history: Content[]) {
    this.chatHistory = history;
  }

  // --- CORE HANDLER: Decides whether to use Local Client or Server Proxy ---
  private async executeRequest(action: string, payload: any): Promise<any> {
    // STRATEGY 1: Local Client (Fastest, works locally if key present)
    if (this.localClient) {
      try {
        return await this.executeLocal(action, payload);
      } catch (e) {
        console.warn("Local execution failed, falling back to proxy...", e);
        // Fallthrough to proxy
      }
    }

    // STRATEGY 2: Serverless Proxy (Secure, works on Vercel)
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload })
      });

      // Handle HTML responses (404/500 pages) which cause JSON parse errors
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") === -1) {
        const text = await response.text();
        console.error("Non-JSON API response:", text.substring(0, 100));
        // If we get an HTML response (likely 404 from Vite proxy failing), assume backend is missing
        throw new Error("Backend unreachable. Please add API_KEY to .env for local development.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server Error: ${response.status}`);
      }

      return await response.json();
    } catch (error: any) {
      console.error("GeminiService execution failed:", error);
      
      // Provide actionable feedback for the missing key scenario
      if (error.message.includes("Backend unreachable") || error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
        throw new Error("Missing API Configuration. Please create a .env file with API_KEY=your_key_here");
      }
      
      throw new Error(error.message || "Connection to AI Failed");
    }
  }

  // --- LOCAL EXECUTION IMPLEMENTATION ---
  private async executeLocal(action: string, payload: any) {
    if (!this.localClient) throw new Error("No local client");

    if (action === 'chat') {
      const chat = this.localClient.chats.create({
        model: 'gemini-2.5-flash',
        history: payload.history || [],
        config: {
          systemInstruction: payload.systemInstruction,
          tools: [{ googleSearch: {} }],
        }
      });
      const res = await chat.sendMessage({ message: payload.message });
      
      const text = res.text || "No response text.";
      const sources: any[] = [];
      const chunks = res.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        });
      }
      return { text, sources };
    }

    if (action === 'quiz') {
       const res = await this.localClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate 5 multiple choice questions about "${payload.topic}". 
                   The difficulty should be intermediate. 
                   Ensure the output is strictly valid JSON matching the schema.
                   Do not add markdown formatting like \`\`\`json. Return just the JSON array.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
                explanation: { type: Type.STRING },
                topic: { type: Type.STRING }
              },
              required: ['question', 'options', 'correctAnswer', 'explanation', 'topic']
            }
          }
        }
      });
      return { text: res.text };
    }

    if (action === 'tts') {
      const res = await this.localClient.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: { parts: [{ text: payload.text }] },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      const audioData = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      return { audioData };
    }
  }

  // --- PUBLIC METHODS ---

  async sendMessage(userMessage: string, context: AIContext): Promise<{ text: string; sources?: { title: string; uri: string }[] }> {
    try {
      // Build Prompt
      let contextString = `[SYSTEM CONTEXT - HIDDEN FROM USER]\nCurrent View: ${context.currentView}\n`;
      
      // Pass stats for both Home and Dashboard views to support AI analysis of user progress
      if ((context.currentView === 'home' || context.currentView === 'dashboard') && context.stats) {
        contextString += `User Stats Overview: ${JSON.stringify(context.stats)}\n`;
      } else if (context.currentView === 'quiz' && context.quizState) {
        contextString += `Current Question: ${context.quizState.currentQuestion?.question}\n`;
        contextString += `Options: ${context.quizState.currentQuestion?.options.join(', ')}\n`;
        contextString += `Correct Answer Explanation: ${context.quizState.currentQuestion?.explanation}\n`;
      }
      contextString += `[END CONTEXT]\n\nUser Query: ${userMessage}`;

      const systemInstruction = `You are EduBridge, a comprehensive and intelligent AI assistant. 
          Your primary goal is to help users learn.
          Guidelines:
          - Act as a knowledgeable tutor.
          - When taking a quiz, provide hints, not answers.
          - If the user is on the dashboard, analyze their stats if asked.
          - Keep responses concise and friendly.
          - Use Markdown.`;

      const data = await this.executeRequest('chat', {
        message: contextString,
        history: this.chatHistory, // Note: For Proxy, this sends history. For Local, it's reused.
        systemInstruction
      });

      // Update History
      this.chatHistory.push({ role: 'user', parts: [{ text: contextString }] });
      this.chatHistory.push({ role: 'model', parts: [{ text: data.text }] });

      return { text: data.text, sources: data.sources };
    } catch (error: any) {
      console.error("Chat Error:", error);
      return { text: `⚠️ ${error.message}` };
    }
  }

  async generateQuiz(topic: string): Promise<QuizQuestion[]> {
    try {
      const data = await this.executeRequest('quiz', { topic });
      let text = data.text;
      
      if (!text) throw new Error("Empty response from AI");

      // Cleanup JSON markdown
      const firstBracket = text.indexOf('[');
      const lastBracket = text.lastIndexOf(']');
      if (firstBracket !== -1 && lastBracket !== -1) {
         text = text.substring(firstBracket, lastBracket + 1);
      }

      return JSON.parse(text) as QuizQuestion[];
    } catch (error: any) {
      console.error("Quiz Generation Error:", error);
      // Re-throw so the UI shows the error state
      throw new Error(error.message);
    }
  }

  async generateSpeech(text: string): Promise<string | null> {
    try {
      const data = await this.executeRequest('tts', { text });
      return data.audioData || null;
    } catch (e) {
      console.error("TTS Error", e);
      return null;
    }
  }

  // Video generation is always client-side as it requires Veo specific flows (often paid key selection)
  async generateEducationalVideo(prompt: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string | null> {
    
    if (typeof window !== 'undefined' && (window as any).aistudio) {
        const aistudio = (window as any).aistudio;
        if (aistudio.hasSelectedApiKey) {
          const hasKey = await aistudio.hasSelectedApiKey();
          if (!hasKey && aistudio.openSelectKey) {
             await aistudio.openSelectKey();
          }
        }
    }

    // Try to get key from env (automatically injected after selection)
    const apiKey = (typeof process !== 'undefined' && process.env.API_KEY) ? process.env.API_KEY : '';
    
    // Create fresh instance
    const freshAi = new GoogleGenAI({ apiKey }); 

    try {
      let operation = await freshAi.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `Educational video animation: ${prompt}. Clear, schematic, high quality, educational style.`,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await freshAi.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) return null;

      const res = await fetch(`${downloadLink}&key=${apiKey}`);
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    } catch (error: any) {
      if (error.message && error.message.includes('Requested entity was not found')) {
         if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
            await (window as any).aistudio.openSelectKey();
            return null; // Let user retry manually
         }
      }
      console.error("Video Generation Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();