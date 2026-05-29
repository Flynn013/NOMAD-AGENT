
'use client';

import { motion } from 'framer-motion';

export const GlobalLoader = () => {
  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-full max-w-md p-4 text-center">
        <h1 className="font-headline text-5xl text-primary animate-pulse mb-8">
          NOMAD AGENT
        </h1>
        <p className="text-sm text-muted-foreground mt-2 animate-pulse font-mono">
          // SYNCHRONIZING WITH THE NETWORK...
        </p>
      </div>
    </motion.div>
  );
};
