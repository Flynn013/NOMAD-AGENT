
'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import L, { type LatLngExpression, type Icon as LeafletIcon, type Map as LeafletMap } from 'leaflet';
import { usePlayerState } from '@/hooks/use-player-state.tsx';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMissionState } from '@/hooks/use-mission-state.tsx';
import { useMap as useMapContextHook, MapNode } from '@/context/map-provider';

// Since we are creating the map instance manually, we don't use react-leaflet's MapContainer.
// We will render TileLayer and other components programmatically or via a context provider.

const RecenterButton = ({ map }: { map: LeafletMap | null }) => {
    const { location } = useMapContextHook();

    const recenter = () => {
        if (map && location) {
            map.setView([location.lat, location.lon], map.getZoom() || 18, {
                animate: true,
                pan: {
                    duration: 0.5
                }
            });
        }
    };

    return (
        <Button size="icon" onClick={recenter} className="absolute top-2 right-2 z-[1001]">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-2"/><path d="M21 12h-2"/><path d="M12 3V1"/><path d="M3 12H1"/><circle cx="12" cy="12" r="3"/></svg>
        </Button>
    )
}

const MapOverlay = () => {
  const { error, location } = useMapContextHook();
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 bg-background p-2 border-t border-border">
      <div className="flex items-center justify-center gap-4 font-mono text-xs text-primary">
        {error ? (
          <div className="flex items-center gap-2 text-destructive">
            <WifiOff className="h-4 w-4" />
            <span>SATELLITE LOCK LOST</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Wifi className="h-4 w-4 animate-pulse" />
            <span>SATELLITE LOCK ACTIVE</span>
          </div>
        )}
        {location && (
          <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
            <span>LAT: {location.lat.toFixed(5)}</span>
            <span>LON: {location.lon.toFixed(5)}</span>
          </div>
        )}
      </div>
    </div>
  );
};


export default function MapPage() {
    const { isLoading, location, nodes, strongholds, handleEncounterProceed, setRecenterCallback } = useMapContextHook();
    const { playerState } = usePlayerState();
    const { mainMission, mainMissionComplete, contactMission, contactMissionComplete } = useMissionState();

    const mapRef = useRef<HTMLDivElement>(null);
    const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
    const markersRef = useRef<L.Marker[]>([]);
    const routesRef = useRef<L.Polyline[]>([]);
    const circlesRef = useRef<L.Circle[]>([]);
    const playerMarkerRef = useRef<L.Marker | null>(null);

    const getFactionColor = useCallback((variable: '--primary' | '--destructive' | '--chart-2' = '--primary') => {
        if (typeof window === 'undefined') {
            return `hsl(130, 80%, 50%)`;
        }
        const rootStyles = getComputedStyle(document.documentElement);
        const color = rootStyles.getPropertyValue(variable).trim();
        return `hsl(${color})`;
    }, []);

    const createMarkerIcon = useCallback((node: MapNode): LeafletIcon => {
        const ICONS: Record<string, string> = {
            'Resource Drop': '<path d="M21 10c0 .8-.5 1.5-1.1 1.8L12 17l-7.9-5.2c-.6-.3-1.1-1-1.1-1.8V7.5c0-.8.5-1.5 1.1-1.8L12 1l7.9 4.7c.6.3 1.1 1 1.1 1.8Z"/><path d="m12 1-7.9 4.7V12l7.9 5.2L20 12V5.7L12 1Z"/><path d="M20 12v7.5c0 .8-.5 1.5-1.1 1.8L12 23l-7.9-5.2c-.6-.3-1.1-1-1.1-1.8V12"/>',
            'Intel Point': '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
            'Hidden Stash': '<path d="M5 12.55a8 8 0 0 1 14 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a4 4 0 0 1 6.95 0"/>',
            'Emergent Kill': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
            'Emergent Sabotage': '<path d="m13 2-3 14h-3l-1-8 10 14H13l1-8z"/>',
            'Emergent Acquisition': '<path d="M21 10c0 .8-.5 1.5-1.1 1.8L12 17l-7.9-5.2c-.6-.3-1.1-1-1.1-1.8V7.5c0-.8.5-1.5 1.1-1.8L12 1l7.9 4.7c.6.3 1.1 1 1.1 1.8Z"/>',
            'Emergent Network Attack': '<path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M12 2v2"/><path d="M12 20v2"/>',
            'Emergent Network Breach': '<path d="m14 2-8.2 8.2c-.2.2-.3.4-.3.6v5.2c0 .6.4 1 1 1h5.2c.2 0 .5-.1.6-.3l8.2-8.2-7.5-7.5zm-5.4 6.6-1.8-1.8 6.3-6.3 1.8 1.8-6.3 6.3z"/>',
            'Rival Agent': '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
            'Stronghold': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
            'StrongholdSubNode': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
            'Mission Point': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/>',
            'Faction Contact': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
            'Intel Cache': '<path d="M21 10c0 .8-.5 1.5-1.1 1.8L12 17l-7.9-5.2c-.6-.3-1.1-1-1.1-1.8V7.5c0-.8.5-1.5 1.1-1.8L12 1l7.9 4.7c.6.3 1.1 1 1.1 1.8Z"/><path d="m12 1-7.9 4.7V12l7.9 5.2L20 12V5.7L12 1Z"/><path d="M20 12v7.5c0 .8-.5 1.5-1.1 1.8L12 23l-7.9-5.2c-.6-.3-1.1-1-1.1-1.8V12"/>', // Box icon
            'High-Value Target': '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', // User icon
            'Compound': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', // Shield icon
            'Priority Contract': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/>', // Target icon
            'default': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>'
        };

        const baseIconPath = `<path d="M12 2L22 12 L12 22 L2 12Z" />`;
        const iconPath = `${ICONS[node.type] || ICONS['default']}`;

        let iconColor: string;
        let glowColor: string;
        let isSpecialNode = false;

        if (node.isVisited) {
            iconColor = '#666666';
            glowColor = '#666666';
        } else if (node.type === 'Faction Contact') {
            iconColor = '#FFFFFF';
            glowColor = '#FFFFFF';
        } else if (['Intel Cache', 'High-Value Target', 'Compound', 'Priority Contract'].includes(node.type)) {
            isSpecialNode = true;
            switch(node.type) {
                case 'Intel Cache': iconColor = '#FFD700'; glowColor = '#FFD700'; break; // Gold
                case 'High-Value Target': iconColor = '#DC143C'; glowColor = '#DC143C'; break; // Crimson
                case 'Compound': iconColor = '#8A2BE2'; glowColor = '#8A2BE2'; break; // BlueViolet
                case 'Priority Contract': iconColor = '#00FFFF'; glowColor = '#00FFFF'; break; // Cyan
                default: iconColor = getFactionColor(); glowColor = getFactionColor(); break;
            }
        } else if (node.type === 'Rival Agent' || node.type === 'Stronghold' || node.type === 'StrongholdSubNode' || node.type === 'Mission Point') {
            iconColor = getFactionColor('--destructive');
            glowColor = getFactionColor('--destructive');
        } else if (node.type.startsWith('Emergent')) {
            iconColor = getFactionColor('--chart-2');
            glowColor = getFactionColor('--chart-2');
        } else {
            iconColor = getFactionColor();
            glowColor = getFactionColor();
        }

        const glowId = `glow-${node.id.replace(/[^a-zA-Z0-9]/g, '')}`;
        const filterDef = `<filter id="${glowId}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="${glowColor}"/></filter>`;
        
        let animationStyle = '';
        if (isSpecialNode) {
            animationStyle = `
                <style>
                    .special-pulse-${glowId} {
                        animation: special-pulse 1.5s infinite;
                        transform-origin: center;
                    }
                    @keyframes special-pulse {
                        0% { transform: scale(1); opacity: 0.8; }
                        50% { transform: scale(1.5); opacity: 0.3; }
                        100% { transform: scale(1); opacity: 0.8; }
                    }
                </style>
            `;
        }
        
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <defs>${filterDef}${animationStyle}</defs>
            <g class="${isSpecialNode ? `special-pulse-${glowId}` : ''}" style="filter:url(#${glowId});">
                <g fill="rgba(0,0,0,0.5)">
                    ${baseIconPath}
                </g>
                 <svg x="5.5" y="5.5" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke-width="1.5">
                  ${iconPath}
                </svg>
            </g>
        </svg>`;

        return L.divIcon({
            html: svg,
            className: '',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
        });
    }, [getFactionColor]);


    useEffect(() => {
        if (!isLoading && mapRef.current && !mapInstance) {
            // Check if map container is already initialized
            if (mapRef.current && (mapRef.current as any)._leaflet_id) {
                return;
            }

            const map = L.map(mapRef.current, {
                center: [location?.lat || 43.6532, location?.lon || -79.3832],
                zoom: 18,
                zoomControl: false,
                minZoom: 13,
                maxZoom: 19,
            });
            
            L.tileLayer(
                "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
                {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                }
            ).addTo(map);

            setMapInstance(map);
        }

        // Cleanup function
        return () => {
            if (mapInstance) {
                mapInstance.remove();
                setMapInstance(null);
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading]);

    // Effect for player marker only
    useEffect(() => {
        if (mapInstance && location) {
            const playerIcon = L.divIcon({
                html: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><style>.pulse { animation: pulse 2s infinite; transform-origin: center; } @keyframes pulse { 0% { transform: scale(0.95); opacity: 1; } 70% { transform: scale(1.4); opacity: 0; } 100% { transform: scale(0.95); opacity: 0; } }</style><circle cx="24" cy="24" r="10" fill="${getFactionColor()}" class="pulse" /><circle cx="24" cy="24" r="6" fill="${getFactionColor()}" /></svg>`,
                className: '',
                iconSize: [48, 48],
                iconAnchor: [24, 24]
            });

            if (!playerMarkerRef.current) {
                playerMarkerRef.current = L.marker([location.lat, location.lon], { icon: playerIcon }).addTo(mapInstance);
            } else {
                playerMarkerRef.current.setLatLng([location.lat, location.lon]);
            }
        }
    }, [mapInstance, location, getFactionColor]);

    // Effect for other map layers
    useEffect(() => {
        if (mapInstance && playerState) {
            // Clear previous layers
            markersRef.current.forEach(marker => marker.remove());
            markersRef.current = [];
            routesRef.current.forEach(route => route.remove());
            routesRef.current = [];
            circlesRef.current.forEach(circle => circle.remove());
            circlesRef.current = [];

            // Add node markers
            nodes.forEach((node: MapNode) => {
                const marker = L.marker([node.location.latitude, node.location.longitude], { icon: createMarkerIcon(node) })
                    .addTo(mapInstance)
                    .on('click', () => {
                        if (node.inInteractionRange && !node.isVisited) {
                            handleEncounterProceed(node);
                        }
                    });
                
                const tooltipContent = `<div style="font-family: monospace; padding: 0.1rem 0.2rem; background-color: #27272a; border: none; color: white;"><h3 style="margin: 0; font-weight: bold; font-size: 14px; color: ${getFactionColor()};">${node.type}</h3><p style="margin: 2px 0 0; color: #a1a1aa; font-size: 10px;">${Math.round(node.distance)}m away</p></div>`;
                marker.bindTooltip(tooltipContent, { direction: "top", offset: [0, -10], permanent: false, className: 'leaflet-tooltip-custom' });

                markersRef.current.push(marker);
            });

             // Add routes
            const activeMainObjective = nodes.find(node => node.id.startsWith('mission-main'));
            if (location && activeMainObjective) {
                const mainRoutePath = [[location.lat, location.lon], [activeMainObjective.location.latitude, activeMainObjective.location.longitude]] as LatLngExpression[];
                const route = L.polyline(mainRoutePath, { color: getFactionColor('--destructive'), dashArray: "1, 10" }).addTo(mapInstance);
                routesRef.current.push(route);
            }

            const activeContactObjective = nodes.find(node => node.id.startsWith('mission-contact'));
            if (location && activeContactObjective) {
                const contactRoutePath = [[location.lat, location.lon], [activeContactObjective.location.latitude, activeContactObjective.location.longitude]] as LatLngExpression[];
                const route = L.polyline(contactRoutePath, { color: "#FFFFFF", dashArray: "1, 10" }).addTo(mapInstance);
                routesRef.current.push(route);
            }

            // Add circles
            playerState.safeHouses.forEach(sh => {
                const circle = L.circle([sh.latitude, sh.longitude], { radius: 45, color: getFactionColor(), fillColor: getFactionColor(), fillOpacity: 0.1, weight: 1 }).addTo(mapInstance);
                circlesRef.current.push(circle);
            });

            strongholds.forEach((sh: MapNode) => {
                const circle = L.circle([sh.location.latitude, sh.location.longitude], { radius: 200, color: getFactionColor('--destructive'), fillColor: getFactionColor('--destructive'), fillOpacity: 0.15, weight: 2 }).addTo(mapInstance);
                circlesRef.current.push(circle);
            });
        }
    }, [mapInstance, nodes, strongholds, playerState, getFactionColor, createMarkerIcon, handleEncounterProceed, location]);

    return (
        <div className='w-full h-full relative'>
            {isLoading ? (
                <div className="w-full h-full flex items-center justify-center bg-black/50">
                    <p className="text-muted-foreground animate-pulse">// ACQUIRING SATELLITE LOCK...</p>
                </div>
            ) : (
                <div id="map" ref={mapRef} style={{ height: '100%', width: '100%', backgroundColor: '#09090b', zIndex: 1 }}>
                  {mapInstance && <RecenterButton map={mapInstance} />}
                </div>
            )}
            <MapOverlay />
        </div>
    );
}
