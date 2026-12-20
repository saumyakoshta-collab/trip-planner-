import { Router } from 'express';
import multer from 'multer';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { extractExperienceIntelligence } from '../services/geminiService.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/places/extract-reel (protected)
router.post('/extract-reel', requireAuth, upload.single('screenshot'), async (req, res) => {
  try {
    const { trip_id, destination, source_url } = req.body;
    const extracted = await extractExperienceIntelligence({
      destination,
      textOrUrl: source_url,
      imageBuffer: req.file?.buffer,
      mimeType: req.file?.mimetype,
    });

    const { data, error } = await supabase
      .from('places')
      .insert({
        trip_id,
        source_url,
        created_by: req.user.id,
        ...extracted,
        confidence: 'ai_estimate',
      })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all saved places for a trip (protected)
router.get('/trip/:tripId', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('places')
    .select('*, votes(*)')
    .eq('trip_id', req.params.tripId)
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// Suggest recommended stops along the route using Gemini
router.post('/recommend-along-route', requireAuth, async (req, res) => {
  try {
    const { destination, stops } = req.body;
    const stopList = (stops || []).map((s) => s.name).join(' -> ');

    const prompt = `
You are a local travel guide. The user is planning a trip to ${destination}.
Their current route stops are: ${stopList || destination}.
Recommend 4 great places (cafes, viewpoints, beaches, or attractions) that are strictly ALONG this route or very close to it.
Return ONLY a valid JSON array (no markdown, no backticks) with this exact shape:
[
  {
    "name": "Place Name",
    "category": "Cafe | Viewpoint | Beach | Attraction",
    "best_time_to_visit": "e.g. Sunset",
    "reason": "Short 1-sentence reason why it's great on this route",
    "lat": 15.5937,
    "lng": 73.7439
  }
]`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const recommendations = JSON.parse(cleaned);

    res.json({ recommendations });
  } catch (err) {
    console.error('Route recommendation error:', err);
    res.status(500).json({ error: 'Failed to fetch recommendations along route' });
  }
});

export default router;