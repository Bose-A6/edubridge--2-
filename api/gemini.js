import { GoogleGenAI, Type } from "@google/genai";

export default async function handler(req, res) {
  // CORS handling
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { action, payload } = req.body;
    
    // Check key in Vercel Environment Variables
    const apiKey = process.env.API_KEY;

    if (!apiKey) {
      console.error("Server Error: API_KEY is missing in environment variables.");
      return res.status(500).json({ 
        error: 'Server Misconfiguration: API_KEY is missing. Please add it to Vercel Settings.' 
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    if (action === 'chat') {
      const { message, history } = payload;
      // Filter out internal client-side history objects if necessary, though SDK handles basic structure
      // Ensure history is in correct format (role, parts)
      const validHistory = (history || []).map(h => ({
        role: h.role,
        parts: h.parts
      }));

      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: validHistory,
        config: {
          systemInstruction: payload.systemInstruction,
          tools: [{ googleSearch: {} }],
        }
      });

      const response = await chat.sendMessage({ message });
      
      const text = response.text || "No response text.";
      const sources = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk) => {
          if (chunk.web) {
            sources.push({ title: chunk.web.title, uri: chunk.web.uri });
          }
        });
      }

      return res.status(200).json({ text, sources });
    }

    if (action === 'quiz') {
       const { topic } = payload;
       const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate 5 multiple choice questions about "${topic}". 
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
      return res.status(200).json({ text: response.text });
    }

    if (action === 'tts') {
      const { text } = payload;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: { parts: [{ text }] },
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      return res.status(200).json({ audioData });
    }

    return res.status(400).json({ error: 'Invalid action' });

  } catch (error) {
    console.error("API Proxy Error:", error);
    return res.status(500).json({ 
      error: error.message || 'Internal Server Error',
      details: error.toString() 
    });
  }
}