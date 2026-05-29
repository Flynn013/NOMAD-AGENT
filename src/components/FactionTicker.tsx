
'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { generateTickerMessage } from '@/lib/narrative';
import { AlertTriangle, Radio } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function FactionTicker() {
  const { playerState } = usePlayerState();
  const [message, setMessage] = useState('');
  const [key, setKey] = useState(0);

  const isAlertMode = playerState.isNarrativeMissionAvailable;

  useEffect(() => {
    if (isAlertMode) {
      setMessage('// CRITICAL MISSION AVAILABLE: Access Mission Board for briefing.');
      setKey(prev => prev + 1); // Force re-render for animation
      return;
    }

    if(playerState.handler) {
        setMessage(generateTickerMessage(playerState.handler));
        setKey(prev => prev + 1);
    }
    
    const intervalId = setInterval(() => {
        if(playerState.handler) {
            setMessage(generateTickerMessage(playerState.handler));
            setKey(prev => prev + 1);
        }
    }, 15000);

    return () => clearInterval(intervalId);
  }, [playerState.handler, isAlertMode]);

  if (!playerState.codename) {
    return null;
  }
  
  const tickerContent = (
     <AnimatePresence mode="wait">
        <motion.div
            key={key}
            initial={{ x: "100%" }}
            animate={{ x: "-100%" }}
            transition={{ duration: 15, ease: "linear", repeat: Infinity }}
            className="whitespace-nowrap"
          >
          {isAlertMode ? (
             <Link href="/missions" className="flex items-center justify-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <span className="text-destructive font-bold">{message}</span>
             </Link>
          ) : (
             <div className="flex items-center justify-center gap-2">
                <Radio className="h-4 w-4 text-primary/50" />
                <span>{message}</span>
             </div>
          )}
        </motion.div>
      </AnimatePresence>
  )

  return (
    <div
      className={cn(
        'w-full text-center px-4 py-1.5 text-xs font-mono border-t border-b transition-colors duration-500 overflow-hidden relative h-8 flex items-center',
        isAlertMode
          ? 'bg-destructive/10 text-destructive border-destructive/20'
          : 'bg-background text-muted-foreground border-border'
      )}
    >
      <div className="absolute inset-0 pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-16 before:bg-gradient-to-r before:from-background before:to-transparent after:absolute after:inset-y-0 after:right-0 after:w-16 after:bg-gradient-to-l after:from-background after:to-transparent" style={{'--tw-gradient-from': 'hsl(var(--background))'} as React.CSSProperties}></div>
      <div className="flex w-full">
        {tickerContent}
      </div>
    </div>
  );
}
