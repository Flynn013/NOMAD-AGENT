
import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: '404 - Not Found',
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 font-headline text-3xl text-destructive">
            <AlertTriangle size={28} />
            404 - Signal Lost
          </CardTitle>
          <CardDescription>
            The frequency you are trying to reach is out of range or does not exist.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Link href="/" className="text-primary hover:underline">
            &gt; Return to Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
