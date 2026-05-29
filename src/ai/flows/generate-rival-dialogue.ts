
'use server';

import { z } from 'zod';
import type { ContactMissionOutput } from './generate-contact-mission';
import { generateRivalResponse } from '@/lib/narrative';

const RivalDialogueInputSchema = z.object({
  playerCodename: z.string(),
  playerFaction: z.enum(['The Network', 'The Collective', 'The Runners']),
  rivalPersona: z.enum(['SILHOUETTE', 'OVERRIDE', 'Z']),
  relationshipScore: z.number().min(-100).max(100),
  conversationHistory: z.array(z.object({
    sender: z.enum(['player', 'rival']),
    text: z.string(),
  })),
  triggeringEvent: z.string(),
  recentPlayerActions: z.string(),
});
export type RivalDialogueInput = z.infer<typeof RivalDialogueInputSchema>;

const RivalDialogueOutputSchema = z.object({
  response: z.string(),
  challenge: z.optional(z.string()),
  isFinalMessage: z.boolean(),
  relationshipScoreChange: z.number().min(-15).max(15),
  missionOffer: z.optional(z.custom<Omit<ContactMissionOutput, 'conversation'>>()),
});
export type RivalDialogueOutput = z.infer<typeof RivalDialogueOutputSchema>;


export async function generateRivalDialogue(input: RivalDialogueInput): Promise<RivalDialogueOutput> {
    return generateRivalResponse(input.rivalPersona, input.playerCodename, input.relationshipScore);
}
