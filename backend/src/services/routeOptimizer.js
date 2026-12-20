function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Greedy nearest-neighbor sequence to minimize backtracking
export function optimizeStopOrder(items) {
  const withCoords = items.filter((i) => i.place?.lat != null && i.place?.lng != null);
  const withoutCoords = items.filter((i) => i.place?.lat == null || i.place?.lng == null);

  if (withCoords.length <= 2) {
    return { ordered: [...withCoords, ...withoutCoords], totalDistanceKm: 0 };
  }

  const remaining = [...withCoords];
  const ordered = [remaining.shift()];
  let totalDistanceKm = 0;

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let nearestIdx = 0;
    let nearestDist = Infinity;

    remaining.forEach((candidate, idx) => {
      const dist = haversineKm(
        current.place.lat,
        current.place.lng,
        candidate.place.lat,
        candidate.place.lng
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = idx;
      }
    });

    totalDistanceKm += nearestDist;
    ordered.push(remaining.splice(nearestIdx, 1)[0]);
  }

  return {
    ordered: [...ordered, ...withoutCoords],
    totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
  };
}