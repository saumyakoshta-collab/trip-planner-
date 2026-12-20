import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractExperienceIntelligence({
  destination,
  textOrUrl,
  imageBuffer,
  mimeType,
}) {
  const prompt = `
You are TripMate's Experience Intelligence engine.
Analyze the provided travel inspiration (reel screenshot, URL metadata, or place description) for a trip to "${destination}".
Return accurate, grounded travel intelligence. Never invent exact live crowd numbers—describe typical patterns clearly.

Input text/URL: ${textOrUrl || 'See attached image'}
`;

  const contents = [prompt];
  if (imageBuffer && mimeType) {
    contents.push({
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ['attraction', 'food', 'hotel', 'activity', 'photo_spot'],
          },
          notes: { type: Type.STRING },
          lat: { type: Type.NUMBER },
          lng: { type: Type.NUMBER },
          best_time_to_visit: { type: Type.STRING },
          peak_hours: { type: Type.STRING },
          quiet_hours: { type: Type.STRING },
          photography_timing: { type: Type.STRING },
          estimated_duration_mins: { type: Type.INTEGER },
        },
        required: [
          'name',
          'category',
          'best_time_to_visit',
          'peak_hours',
          'quiet_hours',
          'photography_timing',
          'estimated_duration_mins',
        ],
      },
    },
  });

  return JSON.parse(response.text);
}

export async function generatePackingList({ destination, startDate, endDate, activities }) {
  const prompt = `
Generate a practical packing list for a group trip to "${destination}" from ${startDate} to ${endDate}.
Planned activities: ${activities.join(', ') || 'sightseeing, dining'}.
Include both personal essentials and shared group items.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            item_name: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['clothing', 'personal', 'documents', 'electronics', 'activity_gear'],
            },
            is_shared: { type: Type.BOOLEAN },
          },
          required: ['item_name', 'category', 'is_shared'],
        },
      },
    },
  });

  return JSON.parse(response.text);
}