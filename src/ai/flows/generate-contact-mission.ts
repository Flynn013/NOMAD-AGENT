
'use server';

import { z } from 'zod';
import { generateNarrative, generateContactEvaluation } from '@/lib/narrative';
import { type ContactType } from '@/hooks/use-player-state';

const ContactEnumSchema = z.enum(['Stealth', 'Hacking', 'Tech', 'Scavenger', 'Assassin']);

const MissionTypeSchema = z.enum(['elimination', 'sabotage', 'acquisition', 'infiltration', 'network-attack', 'network-breach', 'housecleaning', 'transport', 'mainframe-blackout', 'extraction', 'extortion', 'liquidation', 'recon', 'resource-drop', 'intel-point', 'hidden-stash']);

const ContactMissionInputSchema = z.object({
  contactType: ContactEnumSchema,
  contactName: z.string(),
  playerInitialMessage: z.string(),
  relationshipScore: z.number(),
  conversationHistory: z.array(z.object({ sender: z.enum(['player', 'contact']), text: z.string() })).optional(),
});

const ContactMissionOutputSchema = z.object({
  conversation: z.string(),
  missionType: MissionTypeSchema.optional(),
  missionBriefing: z.string().optional(),
  decryptionLevel: z.optional(z.number().min(1).max(3)),
  empCode: z.optional(z.string().length(4)),
  itemName: z.optional(z.string()),
  targetName: z.optional(z.string()),
  networkDifficulty: z.optional(z.number().min(1).max(3)),
  networkSecurityLevel: z.optional(z.number().min(1).max(3)),
  hostileCount: z.optional(z.number().min(3).max(5)),
  targetFileName: z.optional(z.string()),
  codestring: z.optional(z.string()),
  targetWalletName: z.optional(z.string()),
  initialWalletValue: z.optional(z.number()),
  missionBriefingPart1: z.optional(z.string()),
  missionBriefingPart2: z.optional(z.string()),
});
export type ContactMissionOutput = z.infer<typeof ContactMissionOutputSchema>;

const EvaluateConversationInputSchema = z.object({
    contactType: ContactEnumSchema,
    contactName: z.string(),
    playerResponse: z.string(),
    missionWasOffered: z.boolean(),
    relationshipScore: z.number(),
    conversationHistory: z.array(z.object({ sender: z.enum(['player', 'contact']), text: z.string() })).optional(),
});

const EvaluateConversationOutputSchema = z.object({
    didAccept: z.boolean(),
    contactResponse: z.string(),
    isFinished: z.boolean(),
    relationshipScoreChange: z.number().min(-10).max(10),
});
export type EvaluateConversationOutput = z.infer<typeof EvaluateConversationOutputSchema>;


export async function generateContactMission(input: z.infer<typeof ContactMissionInputSchema>): Promise<ContactMissionOutput> {
    return generateNarrative('contact', input.contactType, input.relationshipScore) as ContactMissionOutput;
}

export async function evaluateContactConversation(input: z.infer<typeof EvaluateConversationInputSchema>): Promise<EvaluateConversationOutput> {
    return generateContactEvaluation(input.contactType, input.playerResponse, input.relationshipScore);
}
