import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not logged in');
  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function createTrip(payload: {
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget_total: number;
}) {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/trips`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to create trip');
  return res.json();
}

export async function extractReel(payload: {
  trip_id: string;
  destination: string;
  source_url: string;
  screenshot?: File;
}) {
  const headers = await authHeaders();
  const form = new FormData();
  form.append('trip_id', payload.trip_id);
  form.append('destination', payload.destination);
  form.append('source_url', payload.source_url);
  if (payload.screenshot) form.append('screenshot', payload.screenshot);

  const res = await fetch(`${API_URL}/api/places/extract-reel`, {
    method: 'POST',
    headers,
    body: form,
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to extract place');
  return res.json();
}

export async function getTripPlaces(tripId: string) {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/places/trip/${tripId}`, { headers });
  if (!res.ok) throw new Error('Failed to load places');
  return res.json();
}

export async function votePlace(place_id: string, vote_type: 'must_visit' | 'optional' | 'reject') {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/votes`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ place_id, vote_type }),
  });
  return res.json();
}

export async function getReadiness(tripId: string) {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/trips/${tripId}/readiness`, { headers });
  return res.json();
}

export async function generatePacking(trip_id: string) {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/packing/generate`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ trip_id }),
  });
  return res.json();
}