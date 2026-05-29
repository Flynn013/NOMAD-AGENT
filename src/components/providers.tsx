'use client';

import type { ReactNode } from 'react';
import { PlayerStateProvider } from '@/hooks/use-player-state';
import { TutorialStateProvider } from '@/hooks/use-tutorial-state';
import { MissionStateProvider } from '@/hooks/use-mission-state';
import { MapProvider } from '@/context/map-provider';
import { SidebarProvider } from '@/components/ui/sidebar';

/**
 * Centralized provider wrapper for the application.
 * Firebase providers have been removed to support a local-only identity system.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <PlayerStateProvider>
        <TutorialStateProvider>
          <MissionStateProvider>
            <MapProvider>
              {children}
            </MapProvider>
          </MissionStateProvider>
        </TutorialStateProvider>
      </PlayerStateProvider>
    </SidebarProvider>
  );
}
