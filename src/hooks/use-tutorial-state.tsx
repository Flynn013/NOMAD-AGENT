

'use client';

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { useAuth } from './use-auth';
import { usePlayerState } from './use-player-state';

export type TutorialStage = 
  | 'onboarding' 
  | 'intro' 
  | 'tour_dashboard'
  | 'tour_agent-handler'
  | 'tour_inventory'
  | 'tour_skills'
  | 'tour_safe-house'
  | 'tour_missions'
  | 'tour_elimination'
  | 'tour_sabotage'
  | 'tour_acquisition'
  | 'tour_infiltration'
  | 'tour_network-attack'
  | 'tour_network-breach'
  | 'tour_deliveries'
  | 'tour_terminal'
  | 'tour_map'
  | 'complete';

type TutorialState = {
  stage: TutorialStage;
};

const defaultState: TutorialState = { stage: 'onboarding' };

type TutorialContextType = {
    tutorialState: TutorialState;
    isTutorialStateLoading: boolean;
    advanceTutorial: () => void;
    resetTutorial: () => void;
    setTutorialStage: (stage: TutorialStage) => void;
};

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export const TutorialStateProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: isAuthLoading } = useAuth();
  const { playerState, isPlayerStateLoading, markTutorialAsSeen } = usePlayerState();
  const [tutorialState, setTutorialState] = useState<TutorialState>(defaultState);
  const [isTutorialStateLoading, setIsTutorialStateLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading || isPlayerStateLoading || !playerState) {
      setIsTutorialStateLoading(true);
      return;
    }
    
    let initialState: TutorialState;

    if (user) {
      if (playerState.seenTutorials.includes('onboarding_complete')) {
        initialState = { stage: 'complete' };
      } else if (playerState.codename) {
         // THIS IS THE FIX: If a tour is already in progress, don't reset it.
        if (tutorialState.stage.startsWith('tour_')) {
          initialState = tutorialState;
        } else {
          initialState = { stage: 'intro' };
        }
      } else {
        initialState = defaultState;
      }
    } else {
      initialState = defaultState;
    }
    
    setTutorialState(initialState);
    setIsTutorialStateLoading(false);

  }, [user, isAuthLoading, playerState, isPlayerStateLoading, tutorialState.stage]);
  
  const setTutorialStage = useCallback((stage: TutorialStage) => {
    setTutorialState({ stage });
  }, []);

  useEffect(() => {
    if (
      tutorialState.stage !== 'onboarding' && 
      tutorialState.stage !== 'intro' && 
      tutorialState.stage !== 'complete' &&
      playerState && 
      !playerState.seenTutorials.includes(tutorialState.stage)
    ) {
      markTutorialAsSeen(tutorialState.stage);
    }
    if (tutorialState.stage === 'complete') {
      markTutorialAsSeen('onboarding_complete');
    }
  }, [tutorialState.stage, markTutorialAsSeen, playerState]);


  const advanceTutorial = useCallback(() => {
    setTutorialState(prevState => {
      if (prevState.stage === 'complete') return prevState;
      
      const stageOrder: TutorialStage[] = [
        'onboarding', 
        'intro', 
        'tour_dashboard',
        'tour_missions',
        'tour_safe-house',
        'tour_skills',
        'tour_inventory',
        'tour_agent-handler',
        'tour_map',
        'tour_terminal',
        'tour_deliveries',
        'tour_elimination',
        'tour_sabotage',
        'tour_acquisition',
        'tour_infiltration',
        'tour_network-attack',
        'tour_network-breach',
        'complete'
      ];
      
      const currentIndex = stageOrder.indexOf(prevState.stage);
      if (currentIndex < stageOrder.length - 1) {
        const nextStage = stageOrder[currentIndex + 1];
        return { stage: nextStage };
      }

      return prevState;
    });
  }, []);

  const resetTutorial = useCallback(() => {
      if (typeof window !== 'undefined' && user) {
        localStorage.removeItem(`tutorialState_${user.uid}`);
        setTutorialState(defaultState);
      }
  }, [user]);

  const contextValue = {
    tutorialState,
    isTutorialStateLoading,
    advanceTutorial,
    resetTutorial,
    setTutorialStage,
  };

  return (
    <TutorialContext.Provider value={contextValue}>
      {children}
    </TutorialContext.Provider>
  );
};

export const useTutorialState = (): TutorialContextType => {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorialState must be used within a TutorialStateProvider');
  }
  return context;
};
