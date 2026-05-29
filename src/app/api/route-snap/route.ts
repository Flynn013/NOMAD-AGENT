
'use server';

import {NextResponse} from 'next/server';

const OSRM_BASE_URL = `https://router.project-osrm.org`;

// Helper to calculate a destination point given a starting point, bearing, and distance (haversine formula)
function calculateDestination(lat: number, lon: number, bearing: number, distance: number) {
    const R = 6371e3; // Earth's radius in meters
    const bearingRad = bearing * (Math.PI / 180);
    const latRad = lat * (Math.PI / 180);
    const distRad = distance / R;

    const destLatRad = Math.asin(Math.sin(latRad) * Math.cos(distRad) + Math.cos(latRad) * Math.sin(distRad) * Math.cos(bearingRad));
    const destLonRad = (lon * Math.PI / 180) + Math.atan2(Math.sin(bearingRad) * Math.sin(distRad) * Math.cos(latRad), Math.cos(distRad) - Math.sin(latRad) * Math.sin(destLatRad));

    return {
        latitude: destLatRad * (180 / Math.PI),
        longitude: destLonRad * (180 / Math.PI),
    };
}

// Helper to calculate distance between two coordinates (haversine formula)
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // in metres
}

export async function POST(request: Request) {
  try {
    const {lat, lon, bearing, distance} = await request.json();

    if (lat == null || lon == null || bearing == null || distance == null) {
      return NextResponse.json({error: 'Missing required parameters'}, {status: 400});
    }

    // 1. Calculate a rough destination coordinate. The distance here should be a bit further than the target
    // to ensure the route is long enough. We'll use 1.5x the target distance.
    const destination = calculateDestination(lat, lon, bearing, distance * 1.5);

    // 2. Form the OSRM route URL
    const coordinates = `${lon},${lat};${destination.longitude},${destination.latitude}`;
    const osrmUrl = `${OSRM_BASE_URL}/route/v1/driving/${coordinates}?overview=full&geometries=geojson`;
    
    // 3. Make the request to the OSRM API
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
    const osrmResponse = await fetch(osrmUrl, {signal: controller.signal});
    clearTimeout(timeoutId);

    if (!osrmResponse.ok) {
      return NextResponse.json({error: `Upstream OSRM service failed with status ${osrmResponse.status}`}, {status: 502});
    }

    const osrmData = await osrmResponse.json();

    if (osrmData.code !== 'Ok' || !osrmData.routes || osrmData.routes.length === 0) {
      // If no route is found, fallback to the original rough destination
      return NextResponse.json(destination);
    }
    
    // 4. Find the point along the route that matches the desired walkable distance
    const routeGeometry = osrmData.routes[0].geometry.coordinates; // Array of [lon, lat]
    let traveledDistance = 0;

    for (let i = 0; i < routeGeometry.length - 1; i++) {
        const startPoint = routeGeometry[i];
        const endPoint = routeGeometry[i + 1];
        const segmentDistance = haversineDistance(startPoint[1], startPoint[0], endPoint[1], endPoint[0]);

        if (traveledDistance + segmentDistance >= distance) {
            // The target distance is within this segment.
            // We'll interpolate to find the exact point.
            const remainingDistance = distance - traveledDistance;
            const fraction = remainingDistance / segmentDistance;
            
            const finalLon = startPoint[0] + (endPoint[0] - startPoint[0]) * fraction;
            const finalLat = startPoint[1] + (endPoint[1] - startPoint[1]) * fraction;
            
            return NextResponse.json({
                latitude: finalLat,
                longitude: finalLon,
            });
        }
        traveledDistance += segmentDistance;
    }

    // If the loop finishes, it means the entire route is shorter than the desired distance.
    // In this case, we just return the last point of the route.
    const lastPoint = routeGeometry[routeGeometry.length - 1];
    return NextResponse.json({
        latitude: lastPoint[1],
        longitude: lastPoint[0],
    });

  } catch (error: any) {
    if (error.name === 'AbortError') {
      return NextResponse.json({error: 'Upstream OSRM service timed out'}, {status: 504});
    }
    console.error('Route-snap API error:', error);
    return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
  }
}
