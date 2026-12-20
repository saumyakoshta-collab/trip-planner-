import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { calculateReadinessScore } from '../services/readinessService.js';

const router = Router();

// Create a trip (protected)
router.post('/', requireAuth, async (req, res) => {
  const { title, destination, start_date, end_date, budget_total, owner_name } = req.body;
  const userId = req.user.id;

  const { data: trip, error } = await supabase
    .from('trips')
    .insert({ title, destination, start_date, end_date, budget_total, created_by: userId })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  await supabase.from('trip_members').insert({
    trip_id: trip.id,
    user_id: userId,
    display_name: owner_name || req.user.email.split('@')[0],
    role: 'owner',
  });

  res.status(201).json(trip);
});

// Get trip readiness score
router.get('/:tripId/readiness', async (req, res) => {
  const { tripId } = req.params;
  const { data: trip, error } = await supabase.from('trips').select('*').eq('id', tripId).single();
  if (error) return res.status(404).json({ error: 'Trip not found' });

  const [{ count: itineraryCount }, { data: packingItems }] = await Promise.all([
    supabase.from('itinerary_items').select('*', { count: 'exact', head: true }).eq('trip_id', tripId),
    supabase.from('packing_items').select('*').eq('trip_id', tripId),
  ]);

  res.json(calculateReadinessScore({ trip, itineraryCount: itineraryCount || 0, packingItems: packingItems || [] }));
});

export default router;