import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateResponse = async (userMessage, apiKey) => {
    let errorLog = [];

    // SYSTEM PROMPT FOR CONCISENESS
    const SYSTEM_INSTRUCTION = "You are a helpful AI assistant. Keep your answers extremely concise, short, and compact. Do not use unnecessary words. Max 2-3 sentences unless a list is required.";

    // 1. Try Groq (SDK with Browser Flag)
    try {
        const groq = new Groq({
            apiKey: apiKey,
            dangerouslyAllowBrowser: true
        });

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_INSTRUCTION },
                { role: "user", content: userMessage }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.5, // Lower temp for more focused answers
            max_tokens: 150 // Strict token limit
        });

        return completion.choices[0]?.message?.content;
    } catch (err) {
        console.warn("Groq SDK Failed:", err);
        errorLog.push(`Groq Error: ${err.message}`);
    }

    // 2. Try Gemini (SDK as Backup)
    try {
        const GEMINI_KEY = 'AIzaSyBxTZGas8UaKYH5CxlSG_thsE2NkyhXENQ';
        const genAI = new GoogleGenerativeAI(GEMINI_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        // Prepend instruction since gemini-pro works better with prompt engineering in the msg itself
        const prompt = `${SYSTEM_INSTRUCTION}\n\nUser Query: ${userMessage}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (err) {
        console.error("Gemini SDK Failed:", err);
        errorLog.push(`Gemini Error: ${err.message}`);
    }

    // 3. Failsafe
    return `SYSTEM ERROR: All AI models failed.\n\nLogs:\n${errorLog.join('\n')}`;
};
