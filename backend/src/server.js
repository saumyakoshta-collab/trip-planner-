import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import tripsRoutes from './routes/trips.js';
import placesRoutes from './routes/places.js';
import votesRoutes from './routes/votes.js';
import itineraryRoutes from './routes/itinerary.js';
import packingRoutes from './routes/packing.js';
import liveRoutes from './routes/live.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', app: 'TripMate API' }));

app.use('/api/trips', tripsRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/votes', votesRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/packing', packingRoutes);
app.use('/api/live', liveRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`TripMate backend running on port ${PORT}`));