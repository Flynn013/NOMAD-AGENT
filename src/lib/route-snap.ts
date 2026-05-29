'use client';

export const getRouteSnappedPoint = async (
  lat: number,
  lon: number,
  bearing: number,
  distance: number,
): Promise<{latitude: number; longitude: number} | null> => {
  try {
    const response = await fetch('/api/route-snap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({lat, lon, bearing, distance}),
    });

    if (!response.ok) {
      console.error(`Route-snap failed with status: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (data.latitude && data.longitude) {
      return data;
    }
    return null;
  } catch (error) {
    console.error('Error calling route-snap API:', error);
    return null;
  }
};
