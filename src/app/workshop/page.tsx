
'use client';

// This component is now part of the Safe House page.
// This file is kept to prevent breaking builds, but can be safely removed
// if routing is updated.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function WorkshopRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/safe-house');
  }, [router]);

  return (
    <div className="flex flex-col h-full bg-background items-center justify-center">
        <p className='text-muted-foreground animate-pulse'>// Rerouting to Safe House Terminal...</p>
    </div>
  );
}
