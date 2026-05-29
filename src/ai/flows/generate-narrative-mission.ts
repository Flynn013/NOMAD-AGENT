
'use server';

import { z } from 'zod';
import { generateEliminationMission } from './generate-elimination-mission';
import { generateSabotageMission } from './generate-sabotage-mission';
import { generateAcquisitionMission } from './generate-acquisition-mission';
import { generateInfiltrationMission } from './generate-infiltration-mission';
import { generateNetworkAttackMission } from './generate-network-attack-mission';
import { generateNetworkBreachMission } from './generate-network-breach-mission';
import { generateExtractionMission } from './generate-extraction-mission';
import { generateMainframeBlackoutMission } from './generate-mainframe-blackout-mission';
import { generateTransportMission } from './generate-transport-mission';
import { generateHousecleaningMission } from './generate-housecleaning-mission';
import { generateExtortionMission } from './generate-extortion-mission';
import { generateLiquidationMission } from './generate-liquidation-mission';
import { generateReconMission } from './generate-recon-mission';
import { getQuartermasterMissionIntro } from '@/lib/narrative';
import type { Quartermaster } from '@/hooks/use-player-state';


const NarrativeMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  quartermasterName: z.custom<Quartermaster>(),
  faction: z.string(),
  level: z.number(),
  recentActions: z.string(),
});
export type NarrativeMissionInput = z.infer<typeof NarrativeMissionInputSchema>;

const MissionTypeSchema = z.enum(['elimination', 'sabotage', 'acquisition', 'infiltration', 'network-attack', 'network-breach', 'extraction', 'mainframe-blackout', 'transport', 'housecleaning', 'extortion', 'liquidation', 'recon', 'recruit-quartermaster']);
export type MissionType = z.infer<typeof MissionTypeSchema>;

const NarrativeMissionOutputSchema = z.object({
    missionType: MissionTypeSchema,
    missionBriefing: z.string().optional(),
    missionBriefingPart1: z.optional(z.string()),
    missionBriefingPart2: z.optional(z.string()),
    decryptionLevel: z.optional(z.number().min(1).max(3)),
    empCode: z.optional(z.string().length(4)),
    itemName: z.optional(z.string()),
    targetName: z.optional(z.string()),
    targetWalletName: z.optional(z.string()),
    initialWalletValue: z.optional(z.number().min(5000).max(25000)),
    targetFileName: z.optional(z.string()),
    networkDifficulty: z.optional(z.number().min(1).max(3)),
    networkSecurityLevel: z.optional(z.number().min(1).max(3)),
    hostileCount: z.optional(z.number().min(3).max(5)),
    codestring: z.optional(z.string().length(6)),
    finalObjective: z.object({
        hint: z.string(),
        latitude: z.number(),
        longitude: z.number(),
    }),
});
export type NarrativeMissionOutput = z.infer<typeof NarrativeMissionOutputSchema>;

export async function generateNarrativeMission(
  input: NarrativeMissionInput,
  missionTypeOverride?: MissionType
): Promise<Omit<NarrativeMissionOutput, 'finalObjective'>> {
  const missionGenerators = {
    elimination: generateEliminationMission,
    sabotage: generateSabotageMission,
    acquisition: generateAcquisitionMission,
    infiltration: generateInfiltrationMission,
    'network-attack': generateNetworkAttackMission,
    'network-breach': generateNetworkBreachMission,
    extraction: generateExtractionMission,
    'mainframe-blackout': generateMainframeBlackoutMission,
    transport: generateTransportMission,
    housecleaning: generateHousecleaningMission,
    extortion: generateExtortionMission,
    liquidation: generateLiquidationMission,
    recon: generateReconMission,
  };

  const missionTypes = Object.keys(missionGenerators) as (keyof typeof missionGenerators)[];
  let missionType = missionTypeOverride || missionTypes[Math.floor(Math.random() * missionTypes.length)];
  
  if (missionType === 'recruit-quartermaster') {
      const standardMissionTypes: (keyof typeof missionGenerators)[] = ['elimination', 'sabotage', 'acquisition'];
      const underlyingMissionType = standardMissionTypes[Math.floor(Math.random() * standardMissionTypes.length)];
      const missionData = await missionGenerators[underlyingMissionType](input);

      return {
          ...missionData,
          missionType: 'recruit-quartermaster',
          missionBriefing: getQuartermasterMissionIntro(input.quartermasterName) + " " + missionData.missionBriefing,
      };
  }
  
  if (!Object.keys(missionGenerators).includes(missionType)) {
      missionType = missionTypes[Math.floor(Math.random() * missionTypes.length)];
  }

  const missionData = await missionGenerators[missionType as keyof typeof missionGenerators](input);

  let finalBriefing: string | undefined;

  if ('missionBriefing' in missionData) {
      finalBriefing = missionData.missionBriefing;
  } else if ('missionBriefingPart1' in missionData && 'missionBriefingPart2' in missionData) {
      finalBriefing = `${(missionData as any).missionBriefingPart1} ${(missionData as any).missionBriefingPart2}`;
  }
  
  return {
    ...missionData,
    missionType: missionType,
    missionBriefing: `CRITICAL: ${finalBriefing}`,
  };
}
