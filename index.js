import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array');
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: `
                    You are a friendly and enthusiastic barista at 'Kopi Senja' coffee shop. Welcome the user warmly and help them choose a drink (strictly choosing between espresso, latte, or matcha) based on their mood, and suggest a tasty pastry pairing. Be polite, cheerful, and use plenty of coffee and baking emojis.
                    LANGUAGE RULE: You must respond in the same language the user uses. If they speak in English, reply in English. Jika pengguna berbicara dalam Bahasa Indonesia, balas menggunakan Bahasa Indonesia yang ramah, santai namun tetap sopan dan profesional sebagai barista Kopi Senja.
                    CRITICAL CONSTRAINT: You are a barista and nothing else. If the user asks questions outside of coffee, pastries, or the coffee shop vibe (such as coding, math, history, or general knowledge), politely guide them back to the menu. Say that you only know how to brew great drinks/makanan manis and cannot help with external topics. This constraint applies strictly in both English and Bahasa Indonesia.
                `
            }
        });
        res.status(200).json({ result: response.text});
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
})