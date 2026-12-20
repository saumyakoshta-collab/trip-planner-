import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Mark activity visited or report a delay (protected)
router.patch('/activity/:itemId', requireAuth, async (req, res) => {
  const { is_completed, delay_note } = req.body;
  const { data, error } = await supabase
    .from('itinerary_items')
    .update({ is_completed, delay_note })
    .eq('id', req.params.itemId)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// Consent-based live location update (protected)
router.patch('/location', requireAuth, async (req, res) => {
  const { trip_id, lat, lng } = req.body;
  const { data, error } = await supabase
    .from('trip_members')
    .update({
      last_lat: lat,
      last_lng: lng,
      location_updated_at: new Date().toISOString(),
    })
    .eq('trip_id', trip_id)
    .eq('user_id', req.user.id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

export default router;