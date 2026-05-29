
'use server';

import { z } from 'zod';

const MapNodeInputSchema = z.object({
  mapAreaDescription: z.string(),
  nodeDensity: z.number().min(0).max(1),
});
export type MapNodeInput = z.infer<typeof MapNodeInputSchema>;

const MapNodeSchema = z.object({
  id: z.string(),
  type: z.enum(['Resource Drop', 'Intel Point', 'Mission Point', 'Hidden Stash', 'Rival Agent']),
  location: z.object({ latitude: z.number(), longitude: z.number() }),
  description: z.string(),
  content: z.string(),
});
export type MapNode = z.infer<typeof MapNodeSchema>;

const MapNodeOutputSchema = z.object({
  nodes: z.array(MapNodeSchema),
});
export type MapNodeOutput = z.infer<typeof MapNodeOutputSchema>;

// Procedural generation function
function generateProceduralNodes(input: MapNodeInput): MapNodeOutput {
    // This is a placeholder for procedural generation.
    // In a real implementation, you'd use the input to generate varied nodes.
    const nodes: MapNode[] = [
        {
            id: 'proc-1',
            type: 'Resource Drop',
            location: { latitude: 34.0522, longitude: -118.2437 },
            description: 'Standard resource cache.',
            content: 'Contains 500 Crypto.'
        },
        {
            id: 'proc-2',
            type: 'Intel Point',
            location: { latitude: 34.0532, longitude: -118.2447 },
            description: 'Data terminal with fragmented intel.',
            content: 'A fragment of a corporate memo.'
        },
        {
            id: 'proc-3',
            type: 'Hidden Stash',
            location: { latitude: 34.0512, longitude: -118.2427 },
            description: 'Well-hidden supply locker.',
            content: 'Contains a rare weapon mod.'
        }
    ];
    return { nodes };
}


export async function populateMapNodes(input: MapNodeInput): Promise<MapNodeOutput> {
  // Call the procedural generation function instead of AI
  return generateProceduralNodes(input);
}
