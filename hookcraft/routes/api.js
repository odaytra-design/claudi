const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db/database');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const toneMap = {
  professional: 'professional and trustworthy',
  bold: 'bold, direct, and punchy',
  friendly: 'warm, friendly, and approachable',
  luxury: 'premium, luxury, and exclusive',
  urgent: 'urgent and action-oriented',
  minimal: 'minimal, clean, and simple'
};

// POST /api/generate — generate hook
router.post('/generate', async (req, res) => {
  const { keywords, tone = 'professional' } = req.body;

  if (!keywords || keywords.trim().length === 0) {
    return res.status(400).json({ error: 'Keywords are required' });
  }

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an expert copywriter for business landing pages.
Keywords: "${keywords}"
Tone: ${toneMap[tone] || toneMap.professional}

Generate a landing page hook. Return ONLY valid JSON, no markdown, no extra text:
{
  "headline": "Compelling headline max 10 words",
  "description": "Two sentences that build trust and address pain points",
  "cta": "Action button text max 5 words"
}`
        }
      ]
    });

    const text = message.content[0].text;
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    // Save to history
    const stmt = db.prepare(
      'INSERT INTO history (keywords, tone, headline, description, cta) VALUES (?, ?, ?, ?, ?)'
    );
    const result = stmt.run(keywords, tone, parsed.headline, parsed.description, parsed.cta);

    res.json({ ...parsed, id: result.lastInsertRowid });

  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: 'Failed to generate hook' });
  }
});

// POST /api/page — generate full landing page HTML
router.post('/page', async (req, res) => {
  const { headline, description, cta, keywords } = req.body;

  if (!headline) {
    return res.status(400).json({ error: 'Headline is required' });
  }

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `Create a complete, beautiful, modern landing page HTML file for a business service.

Content to use:
- Headline: ${headline}
- Description: ${description}
- CTA: ${cta}
- Keywords: ${keywords || ''}

Requirements:
- Single HTML file with embedded CSS and JS
- Dark, modern design with gradient accents
- Sections: Hero, Features (3 cards), How it works (3 steps), CTA section, Footer
- Responsive and mobile-friendly
- Use Google Fonts
- Smooth scroll animations
- Return ONLY the complete HTML, no explanation`
        }
      ]
    });

    const html = message.content[0].text;
    res.json({ html });

  } catch (err) {
    console.error('Page error:', err);
    res.status(500).json({ error: 'Failed to generate page' });
  }
});

// GET /api/history — get saved results
router.get('/history', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT * FROM history ORDER BY created_at DESC LIMIT 50'
    ).all();
    res.json(rows);
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// DELETE /api/history/:id — delete a result
router.delete('/history/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM history WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

module.exports = router;
