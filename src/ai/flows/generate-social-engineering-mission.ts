
'use server';
import { z } from 'zod';
import { generateSocialEngineeringContent, evaluateSocialEngineeringResponse } from '@/lib/narrative';

const SocialEngineeringMissionInputSchema = z.object({
  playerLevel: z.number(),
  corporateLadderRank: z.number().min(0),
});
export type SocialEngineeringMissionInput = z.infer<typeof SocialEngineeringMissionInputSchema>;

const TargetDossierSchema = z.object({
  name: z.string(),
  jobTitle: z.string(),
  personality: z.string(),
  motivation: z.string(),
  vulnerability: z.string(),
});

const SocialEngineeringMissionOutputSchema = z.object({
  targetDossier: TargetDossierSchema,
  missionObjective: z.string(),
  playerRole: z.string(),
  openingLine: z.string(),
});
export type SocialEngineeringMissionOutput = z.infer<typeof SocialEngineeringMissionOutputSchema>;

export async function generateSocialEngineeringMission(input: SocialEngineeringMissionInput): Promise<SocialEngineeringMissionOutput> {
  return generateSocialEngineeringContent();
}

const EvaluateSocialEngineeringInputSchema = z.object({
  playerInput: z.string(),
  conversationHistory: z.array(z.object({ sender: z.enum(['player', 'target']), text: z.string() })),
  targetDossier: TargetDossierSchema,
  missionObjective: z.string(),
});
export type EvaluateSocialEngineeringInput = z.infer<typeof EvaluateSocialEngineeringInputSchema>;

const EvaluateSocialEngineeringOutputSchema = z.object({
  success: z.boolean(),
  targetResponse: z.string(),
  isFinished: z.boolean(),
});
export type EvaluateSocialEngineeringOutput = z.infer<typeof EvaluateSocialEngineeringOutputSchema>;

export async function evaluateSocialEngineeringAttempt(input: EvaluateSocialEngineeringInput): Promise<EvaluateSocialEngineeringOutput> {
    return evaluateSocialEngineeringResponse(input.playerInput, input.targetDossier);
}
