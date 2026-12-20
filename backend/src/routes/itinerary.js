import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { optimizeStopOrder } from '../services/routeOptimizer.js';

const router = Router();

router.post('/optimize', requireAuth, async (req, res) => {
  const { trip_id, day_number } = req.body;
  const { data: items, error } = await supabase
    .from('itinerary_items')
    .select('*, place:places(*)')
    .eq('trip_id', trip_id)
    .eq('day_number', day_number);

  if (error) return res.status(400).json({ error: error.message });

  const { ordered, totalDistanceKm } = optimizeStopOrder(items || []);

  await Promise.all(
    ordered.map((item, idx) =>
      supabase.from('itinerary_items').update({ order_index: idx }).eq('id', item.id)
    )
  );

  res.json({ day_number, total_distance_km: totalDistanceKm, optimized_itinerary: ordered });
});

export default router;