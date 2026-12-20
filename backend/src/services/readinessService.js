export function calculateReadinessScore({ trip, itineraryCount, packingItems }) {
  const accommodation = trip.accommodation_booked ? 100 : 0;
  const transport = trip.transport_booked ? 100 : 0;
  const budget = trip.budget_total > 0 ? 100 : 0;
  const itinerary = Math.min(100, itineraryCount * 20);

  const packedCount = packingItems.filter((i) => i.is_packed).length;
  const essentials =
    packingItems.length === 0 ? 0 : Math.round((packedCount / packingItems.length) * 100);

  const overall = Math.round(
    accommodation * 0.25 +
      transport * 0.2 +
      itinerary * 0.2 +
      budget * 0.15 +
      essentials * 0.2
  );

  const pending = [];
  if (!trip.accommodation_booked) pending.push('Confirm accommodation booking');
  if (!trip.transport_booked) pending.push('Confirm transportation');
  if (itinerary < 80) pending.push('Add more finalized places to the itinerary');
  if (trip.budget_total <= 0) pending.push('Set an estimated trip budget');
  if (essentials < 100) pending.push('Complete group packing checklist');

  return {
    overall_score: overall,
    breakdown: { accommodation, transport, itinerary, budget, essentials },
    pending_actions: pending,
  };
}