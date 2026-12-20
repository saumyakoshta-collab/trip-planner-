import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  const { place_id, vote_type } = req.body;
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from('votes')
    .upsert({ place_id, user_id, vote_type }, { onConflict: 'place_id,user_id' })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  // Recalculate group compatibility score
  const { data: votes } = await supabase.from('votes').select('vote_type').eq('place_id', place_id);
  const weights = { must_visit: 2, optional: 1, reject: -2 };
  const rawScore = (votes || []).reduce((sum, v) => sum + weights[v.vote_type], 0);
  const maxScore = Math.max(1, (votes || []).length * 2);
  const compatibilityPct = Math.round(((rawScore + maxScore) / (2 * maxScore)) * 100);

  res.json({ vote: data, compatibility_score: compatibilityPct, total_votes: votes.length });
});

export default router;