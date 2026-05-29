
'use client';

export const snapToRoad = async (
  lat: number,
  lon: number
): Promise<{latitude: number; longitude: number} | null> => {
  try {
    const response = await fetch('/api/snap-to-roads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({lat, lon}),
    });

    if (!response.ok) {
      // The proxy already handled the error, so we just log it and return null
      console.error(`Snap-to-road failed with status: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (data.latitude && data.longitude) {
      return data;
    }
    return null;
  } catch (error) {
    console.error('Error calling snap-to-road API:', error);
    return null;
  }
};
