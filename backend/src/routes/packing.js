import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { generatePackingList } from '../services/geminiService.js';

const router = Router();

router.post('/generate', requireAuth, async (req, res) => {
  try {
    const { trip_id } = req.body;
    const { data: trip } = await supabase.from('trips').select('*').eq('id', trip_id).single();
    const { data: places } = await supabase.from('places').select('name').eq('trip_id', trip_id);

    const suggested = await generatePackingList({
      destination: trip.destination,
      startDate: trip.start_date,
      endDate: trip.end_date,
      activities: (places || []).map((p) => p.name),
    });

    const rows = suggested.map((item) => ({ ...item, trip_id }));
    const { data, error } = await supabase.from('packing_items').insert(rows).select();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Claim a shared packing item for the logged-in user
router.patch('/:itemId/claim', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('packing_items')
    .update({ assigned_to: req.user.id })
    .eq('id', req.params.itemId)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

export default router;