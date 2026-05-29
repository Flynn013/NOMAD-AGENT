'use client';
import { Suspense, useEffect } from 'react';
import { DecryptionPlatform } from '@/components/decryption-platform';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { useTutorialState } from '@/hooks/use-tutorial-state';

function DecryptionContent() {
  const searchParams = useSearchParams();
  const { tutorialState, setTutorialStage } = useTutorialState();
  const isTutorial = searchParams.get('tutorial') === 'true';
  const isMinigameOpen = searchParams.get('minigame') === 'open';

  useEffect(() => {
    if (isTutorial && tutorialState.stage === 'decryption_briefing') {
      setTutorialStage('decryption_inprogress');
    }
  }, [isTutorial, tutorialState.stage, setTutorialStage]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-primary">
          Decryption Platform
        </CardTitle>
        <CardDescription>
          // Decrypt secured packages or analyze corrupted data strings.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DecryptionPlatform isTutorial={isTutorial} isMinigameOpen={isMinigameOpen} />
      </CardContent>
    </Card>
  );
}

export default function DecryptionPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DecryptionContent />
    </Suspense>
  )
}
