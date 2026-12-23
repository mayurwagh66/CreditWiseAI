const { GoogleGenAI } = require('@google/genai');

let client = null;

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    return null;
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey });
  }
  return client;
};

const getGeminiModelName = () => process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

module.exports = { getGeminiClient, getGeminiModelName };
