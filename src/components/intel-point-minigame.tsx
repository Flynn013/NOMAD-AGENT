'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Folder, FileText } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state';

const IntelPointMinigameComponent = memo(({ onComplete }: { onComplete: (success: boolean) => void; }) => {
  const [isDropped, setIsDropped] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { playerState } = usePlayerState();
  const hasAutoSplicer = playerState.gear1 === 'tech_gear_4' || playerState.gear2 === 'tech_gear_4';
  const hasFieldMastery = playerState.mod === 'mod_tech_4';

  useEffect(() => {
    if (hasAutoSplicer || hasFieldMastery) {
      setIsDropped(true);
      setTimeout(() => onComplete(true), 500);
    }
  }, [hasAutoSplicer, hasFieldMastery, onComplete]);

  const handleDrop = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (hasAutoSplicer || hasFieldMastery) return;

    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const dropX = info.point.x - containerRect.left;

      // The drop zone is the rightmost 25% of the container
      if (dropX > containerRect.width * 0.75) {
        setIsDropped(true);
        setTimeout(() => onComplete(true), 500);
      }
    }
  };

  if (hasAutoSplicer || hasFieldMastery) {
     return (
      <div className="text-center p-4">
        <h3 className="font-headline text-primary text-xl">{hasFieldMastery ? 'FIELD MASTERY' : 'AUTO-SPLICER'} ACTIVE</h3>
        <p className="text-muted-foreground mt-2">Bypassing lock...</p>
      </div>
     )
  }

  return (
    <div>
      <div
        ref={containerRef}
        className="relative my-6 h-48 flex items-center justify-between bg-black/50 border rounded-md p-4"
      >
        {!isDropped && (
          <motion.div
            drag
            dragConstraints={containerRef}
            dragElastic={0.2}
            onDragEnd={handleDrop}
            className="absolute left-10 cursor-pointer z-10 p-2 bg-background rounded-md shadow-lg flex flex-col items-center"
          >
            <FileText className="w-10 h-10 text-primary" />
            <span className="text-xs font-mono">INTEL.dat</span>
          </motion.div>
        )}

        <div
          className="absolute right-10 flex flex-col items-center"
        >
          <Folder className={`w-20 h-20 transition-colors ${isDropped ? 'text-primary' : 'text-muted-foreground'}`} />
          <span className="text-xs font-mono">ARCHIVE</span>
        </div>
      </div>

       <div className="mt-4">
         <Button onClick={() => onComplete(true)} className="w-full">
            {isDropped ? 'Intel Secured!' : 'Bypass Transfer'}
         </Button>
      </div>
    </div>
  );
});
IntelPointMinigameComponent.displayName = 'IntelPointMinigame';
export const IntelPointMinigame = IntelPointMinigameComponent;
export default IntelPointMinigame;
