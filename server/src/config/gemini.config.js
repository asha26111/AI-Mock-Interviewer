import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL_NAME = 'gemini-3.8-flash';

const generateContent = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response?.text();
    if (!text) {
      throw new Error('Empty response from Gemini');
    }
    return text;
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw new Error(`Gemini API failed: ${error.message}`);
  }
};

export { generateContent };
