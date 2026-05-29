
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function InventoryRedirect() {
    const router = useRouter();
    useEffect(() => {
        router.replace('/loadout');
    }, [router]);

    return (
        <div className="flex flex-col h-full bg-background items-center justify-center">
            <p className='text-muted-foreground animate-pulse'>// Rerouting to Loadout...</p>
        </div>
    );
}
