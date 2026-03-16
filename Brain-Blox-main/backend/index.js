import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.post('/generate-questions', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Missing "text" in body' });
    }
    if (!OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OPENAI_API_KEY not configured on server' });
    }

    const prompt = `
Tu es un assistant pédagogique.
À partir du texte suivant (extrait de cours), génère 5 QCM au format JSON strict:

[
  {
    "id": "q1",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correctIndex": 0,
    "explanation": "..."
  }
]

Texte du cours:
${text.slice(0, 4000)}
`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenAI error:', errText);
      return res.status(500).json({ error: 'OpenAI API error', detail: errText });
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content || '[]';

    let parsed = [];
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error('JSON parse error from OpenAI content:', raw);
      return res.status(500).json({ error: 'Bad JSON from AI' });
    }

    const questions = parsed.map((q, i) => ({
      id: q.id || 'q_' + (i + 1),
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation || '',
    }));

    return res.json({ questions });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Brain Blox backend listening on port ${PORT}`);
});

