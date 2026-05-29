
'use server';

import {NextResponse} from 'next/server';

export async function POST(request: Request) {
  try {
    const {lat, lon} = await request.json();

    if (lat == null || lon == null) {
      return NextResponse.json(
        {error: 'Missing latitude or longitude'},
        {status: 400}
      );
    }

    // Use the more stable official project OSRM router
    const osrmUrl = `https://router.project-osrm.org/nearest/v1/driving/${lon},${lat}`;

    // Make the request to the OSRM API with a timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10-second timeout

    const osrmResponse = await fetch(osrmUrl, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!osrmResponse.ok) {
      // OSRM service returned an error (e.g., 404, 500, 410)
      return NextResponse.json(
        {error: `Upstream OSRM service failed with status ${osrmResponse.status}`},
        {status: 502} // Bad Gateway
      );
    }

    const responseText = await osrmResponse.text();
    let osrmData;

    try {
      osrmData = JSON.parse(responseText);
    } catch (e) {
      // This catches cases where OSRM returns HTML or other non-JSON content
      return NextResponse.json(
        {error: 'Upstream OSRM service returned invalid data'},
        {status: 502}
      );
    }

    if (osrmData.code === 'Ok' && osrmData.waypoints && osrmData.waypoints.length > 0) {
      const snappedLocation = osrmData.waypoints[0].location;
      
      // OSRM returns [longitude, latitude]
      const longitude = snappedLocation[0];
      const latitude = snappedLocation[1];

      return NextResponse.json({latitude, longitude});
    } else {
      return NextResponse.json(
        {error: 'No snapped location found'},
        {status: 404}
      );
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      return NextResponse.json(
        {error: 'Upstream OSRM service timed out'},
        {status: 504} // Gateway Timeout
      );
    }
    console.error('Snap-to-roads API error:', error);
    return NextResponse.json(
      {error: 'Internal Server Error'},
      {status: 500}
    );
  }
}

