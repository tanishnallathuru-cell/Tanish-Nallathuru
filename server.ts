import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini API Proxy
  app.post('/api/gemini/insights', async (req, res) => {
    try {
      const { healthData } = req.body;
      const prompt = `Analyze this health data and provide 3 personalized wellness insights: ${JSON.stringify(healthData)}. Format as a bulleted list with encouraging tone.`;
      
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      res.json({ insights: result.text });
    } catch (error) {
      console.error('Gemini Error:', error);
      res.status(500).json({ error: 'Failed to generate insights' });
    }
  });

  // Food Search Proxy (Mocking or using a simple AI search for now since no Nutritix key provided)
  app.post('/api/food/search', async (req, res) => {
    try {
      const { query } = req.body;
      const prompt = `Provide nutritional info for "${query}". Return a JSON object with: name, calories, protein, carbs, fat (all numbers per 100g or obvious serving). 
      Format strictly as JSON: {"name": string, "calories": number, "protein": number, "carbs": number, "fat": number}`;
      
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      res.json(JSON.parse(result.text));
    } catch (error) {
      console.error('Food Search Error:', error);
      res.status(500).json({ error: 'Failed to search food' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
