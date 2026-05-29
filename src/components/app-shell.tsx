'use client';

import * as React from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutGrid, ListChecks, Wrench, Home, LogOut, CreditCard, Package, Map as MapIcon, Users, FileText, Box, Recycle, Settings } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { useTutorialState } from '@/hooks/use-tutorial-state.tsx';
import { TutorialIntroDialog } from './TutorialIntroDialog';
import { MissionCompletionDialog } from './mission-completion-dialog';
import { GlobalMissionEncounter } from './global-mission-encounter';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { FactionOfferDialog } from './faction-offer-dialog';
import { useMap } from '@/context/map-provider';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useMissionState } from '@/hooks/use-mission-state';
import { cn } from '@/lib/utils';
import { CriticalContractIntroDialog } from './critical-contract-intro-dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { RivalCommsDialog } from './rival-comms-dialog';
import { HandlerMessageDialog } from './handler-message-dialog';
import { Button } from './ui/button';
import { GlobalLoader } from './global-loader';
import { GuidedTourDialog } from './guided-tour-dialog';
import { NemesisCommsDialog } from './nemesis-comms-dialog';
import { Card } from './ui/card';
import { ProactiveEngine } from './proactive-engine';

const primaryNavItems = [
  { href: '/', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/map', icon: MapIcon, label: 'Map' },
  { href: '/missions', icon: ListChecks, label: 'Missions' },
];

const secondaryNavItems = [
  { href: '/loadout', icon: Box, label: 'Loadout' },
  { href: '/skills', icon: Wrench, label: 'Skills' },
  { href: '/contacts', icon: Users, label: 'Contacts' },
  { href: '/safe-house', icon: Home, label: 'Safe House' },
  { href: '/inventory/files', icon: FileText, label: 'Files' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

const getPageTitle = (pathname: string) => {
  if (pathname.startsWith('/terminal')) return 'Terminal';
  if (pathname.startsWith('/agent-handler')) return 'Agent Handler';

  let bestMatch = '';
  let longestMatch = -1;

  const allNavItems = [...primaryNavItems, ...secondaryNavItems];

  for (const item of allNavItems) {
    if (pathname === item.href) {
      return item.label;
    }
    if (pathname.startsWith(item.href) && item.href.length > longestMatch) {
      longestMatch = item.href.length;
      bestMatch = item.label;
    }
  }

  if (pathname.startsWith('/inventory')) return 'Inventory';
  if (pathname.startsWith('/augments')) return 'Augments';
  
  return bestMatch;
}

const HeaderContent = React.memo(() => {
    const pathname = usePathname();
    const { playerState } = usePlayerState();
    const title = getPageTitle(pathname);

    const showBlueprintFragments = pathname === '/safe-house' || pathname === '/black-market';
    const showSkillPoints = pathname === '/skills';
    const showCrypto = pathname === '/safe-house' || pathname === '/black-market' || pathname === '/decryption';

    return (
        <header className="flex items-center justify-between p-4 border-b shrink-0 bg-background/80 backdrop-blur-md sticky top-0 z-40">
            <div className="flex items-center gap-4">
            <h1 className="text-2xl font-headline tracking-wider">{title}</h1>
            </div>
            <div className='flex items-center gap-4'>
              {showBlueprintFragments && (
                  <div className="bg-muted px-4 py-2 rounded-md flex items-center gap-2">
                      <Package className="h-4 w-4 text-primary" />
                      <span className="font-bold text-primary">
                          {playerState?.blueprintFragments}
                      </span>
                  </div>
              )}
              {showSkillPoints && (
                  <div className="bg-muted px-4 py-2 rounded-md">
                      <span className="font-bold text-primary">
                          {playerState?.skillPoints}
                      </span>{' '}
                      <span className="text-muted-foreground text-xs">SP</span>
                  </div>
              )}
              {showCrypto && (
                  <div className="bg-muted px-4 py-2 rounded-md flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-primary" />
                      <span className="font-bold text-primary">
                          {playerState?.credits.toLocaleString()}
                      </span>
                  </div>
              )}
            </div>
      </header>
    )
});
HeaderContent.displayName = 'HeaderContent';

const NavGrid = ({ onLinkClick }: { onLinkClick?: () => void }) => {
    const pathname = usePathname();
    const { recenterMap } = useMap();
    
    const handleNavClick = (href: string) => {
        if (href === '/map') {
            recenterMap();
        }
        if (onLinkClick) {
            onLinkClick();
        }
    };

    return (
        <div className="p-4 space-y-4">
            <div className="space-y-2">
                {primaryNavItems.map(item => (
                    <Link key={item.href} href={item.href} onClick={() => handleNavClick(item.href)}>
                        <Card className={cn(
                            "flex items-center justify-start p-4 gap-4 h-full transition-all active:scale-[0.98]",
                            pathname === item.href ? "bg-primary/10 border-primary ring-1 ring-primary" : "bg-muted/50 border-border"
                        )}>
                            <item.icon className="h-6 w-6 text-primary" />
                            <span className="font-bold text-lg">{item.label}</span>
                        </Card>
                    </Link>
                ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
                {secondaryNavItems.map(item => (
                    <Link key={item.href} href={item.href} onClick={() => handleNavClick(item.href)}>
                        <Card className={cn(
                            "flex flex-col items-center justify-center p-3 gap-2 aspect-square h-full transition-all active:scale-[0.95]",
                            pathname === item.href ? "bg-primary/10 border-primary ring-1 ring-primary" : "bg-muted/50 border-border"
                        )}>
                            <item.icon className="h-6 w-6 text-primary" />
                            <span className="font-bold text-[10px] uppercase tracking-tighter text-center">{item.label}</span>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

const MobileSidebarTrigger = () => {
  const { isMobile, setOpenMobile } = useSidebar();
  const { playerState } = usePlayerState();
  if (!isMobile) return null;

  const position = playerState?.sidebarPosition || 'left';

  return (
    <SheetTrigger asChild>
      <button
        onClick={() => setOpenMobile(true)}
        className={cn(
          "fixed top-1/2 -translate-y-1/2 z-50 w-3 h-24 bg-primary/20 backdrop-blur-sm border border-primary/30 active:bg-primary/40 transition-colors md:hidden",
          position === 'left' ? 'left-0 rounded-r-xl' : 'right-0 rounded-l-xl'
        )}
        aria-label="Open navigation"
      >
        <div className="w-1 h-8 bg-primary rounded-full mx-auto" />
      </button>
    </SheetTrigger>
  );
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { playerState, isPlayerStateLoading, resetPlayerState } = usePlayerState();
  const { openMobile, setOpenMobile } = useSidebar();
  
  useWakeLock();
  
  React.useEffect(() => {
    if (!playerState) return;
    const root = document.documentElement;
    const themes = ['theme-network', 'theme-collective', 'theme-runners', 'theme-white', 'theme-black', 'theme-pink', 'theme-purple'];
    root.classList.remove(...themes);

    const themeClass = playerState.uiColor || '';
    if (themeClass) {
      root.classList.add(themeClass);
    } else if (playerState.faction) {
        switch(playerState.faction) {
            case 'The Network': root.classList.add('theme-network'); break;
            case 'The Runners': root.classList.add('theme-runners'); break;
            case 'The Collective': root.classList.add('theme-collective'); break;
        }
    }
  }, [playerState?.uiColor, playerState?.faction]);

  const isOnboardingPage = pathname === '/onboarding';

  // Redirect to onboarding if no profile exists
  React.useEffect(() => {
    if (!isPlayerStateLoading && !playerState?.codename && !isOnboardingPage) {
      router.replace('/onboarding');
    }
  }, [isPlayerStateLoading, playerState, router, isOnboardingPage]);

  if (isPlayerStateLoading) return <GlobalLoader />;

  if (isOnboardingPage && !playerState?.codename) {
    return <>{children}</>;
  }

  const getMobileTitle = () => {
    if (!playerState?.codename) return 'NOMAD AGENT';
    switch (playerState.faction) {
      case 'The Collective': return `Asset: ${playerState.codename}`;
      case 'The Network': return `Agent: ${playerState.codename}`;
      case 'The Runners': return `Runner: ${playerState.codename}`;
      default: return 'NOMAD AGENT';
    }
  };
  
  const isMapPage = pathname === '/map';

  return (
    <>
      <ProactiveEngine />
      <Sidebar side={playerState?.sidebarPosition || 'left'} collapsible="icon">
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2">
            <h1 className="font-headline text-2xl text-primary tracking-widest">NOMAD AGENT</h1>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <NavGrid />
        </SidebarContent>
        <SidebarFooter className="p-4 border-t gap-2">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="w-full opacity-70 hover:opacity-100">
                        <Recycle className="mr-2 h-4 w-4" /> Reset Agent
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Full System Wipe?</AlertDialogTitle>
                        <AlertDialogDescription>Permanently delete all local character progress and faction allegiance.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Abort</AlertDialogCancel>
                        <AlertDialogAction onClick={resetPlayerState} className="bg-destructive">WIPE DATA</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </SidebarFooter>
      </Sidebar>
      
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SidebarInset className={cn("flex flex-col", isMapPage ? 'h-dvh' : 'h-full')}>
            <HeaderContent />
            <main className="flex-1 overflow-y-auto h-full pb-safe">
                <div className="p-4 lg:p-6 max-w-7xl mx-auto w-full">
                    {children}
                </div>
            </main>
        </SidebarInset>
        <MobileSidebarTrigger />
        <TutorialIntroDialog />
        <GuidedTourDialog />
        <MissionCompletionDialog />
        <GlobalMissionEncounter />
        <FactionOfferDialog />
        <CriticalContractIntroDialog />
        <RivalCommsDialog />
        <HandlerMessageDialog />
        <NemesisCommsDialog />

        <SheetContent side={playerState?.sidebarPosition === 'left' ? 'left' : 'right'} className="p-0 flex flex-col w-full max-w-xs bg-sidebar border-none shadow-2xl">
            <SidebarHeader className="p-6 border-b">
              <Link href="/" className="flex items-center gap-2" onClick={() => setOpenMobile(false)}>
                <h1 className="font-headline text-3xl text-primary tracking-widest leading-none">
                  {getMobileTitle().toUpperCase()}
                </h1>
              </Link>
            </SidebarHeader>
            <SidebarContent className="flex-1 overflow-y-auto">
              <NavGrid onLinkClick={() => setOpenMobile(false)} />
            </SidebarContent>
            <SidebarFooter className="p-6 border-t bg-black/20 pb-safe">
              <div className="flex flex-col gap-3">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10 w-full">
                            <Recycle className="mr-2 h-4 w-4" /> WIPE PROGRESS
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>This will permanently delete all your local character progress.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>CANCEL</AlertDialogCancel>
                            <AlertDialogAction onClick={resetPlayerState} className='bg-destructive'>CONFIRM WIPE</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </div>
            </SidebarFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
