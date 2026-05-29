'use client';

import { useCallback, useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { 
    generateNarrative, 
    generateDebrief, 
    generateCannedResponse, 
    generateRivalResponse, 
    generateContactEvaluation, 
    generateSocialEngineeringContent, 
    evaluateSocialEngineeringResponse 
} from '@/lib/narrative';
import { type PlayerState } from '@/hooks/use-player-state';

/**
 * A hook that handles narrative generation.
 * It uses the Gemini API if a key is provided, falling back to local procedural logic
 * if the AI fails or the key is not set.
 */
export function useNarrative() {
    const [isGenerating, setIsGenerating] = useState(false);

    const callLocalEngine = useCallback(async (action: string, params: any) => {
        setIsGenerating(true);
        
        let result: any = null;
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

        if (apiKey) {
            try {
                const ai = new GoogleGenAI({ apiKey });
                const sysPrompt = "You are the AI game master for a cyberpunk espionage game called 'SPLINTER'. Generate narrative content in JSON format that matches the requested action. Never use markdown code blocks for your responses, return pure JSON.";
                
                let prompt = "";
                switch (action) {
                    case 'generateMission':
                        prompt = `Generate a cyberpunk espionage mission of type '${params.type}'. 
Handler/giver: '${params.character}'. 
Player state: ${JSON.stringify(params.playerState || {})}. 
Their relationship score with the handler (if applicable) is ${params.relationshipScore || 0}.
Conversation history leading up to this: ${JSON.stringify(params.conversationHistory || [])}.
Provide a unique, richly detailed mission briefing. The handler's tone should be heavily influenced by the relationship score, past actions, and conversation history. Include personal remarks directed at the player's codename and history if possible.
Respond in JSON with these keys based on type: 
- For all: 'missionBriefing' (string), 'targetName' (string, optional)
- If contact: 'conversation' (string, initial message from the contact about the mission)
- If sabotage: 'empCode' (4-char string)
- If acquisition: 'itemName', 'decryptionLevel' (1-3)
- If extraction: 'targetFileName'
- If network-attack/breach: 'networkDifficulty' / 'networkSecurityLevel' (1-3)
- If mainframe-blackout: 'missionBriefingPart1', 'missionBriefingPart2', 'codestring' (6-char)
- If housecleaning: 'missionBriefingPart1', 'missionBriefingPart2', 'hostileCount' (3-5)
- If extortion: 'missionBriefingPart1', 'missionBriefingPart2', 'targetFileName'
- If liquidation: 'missionBriefingPart1', 'missionBriefingPart2', 'targetWalletName', 'initialWalletValue' (5000-25000)`;
                        break;
                    case 'generateDebrief':
                        prompt = `Generate a short debrief for a '${params.missionType}' mission from handler '${params.handler}'. 
Success status: ${params.wasSuccess}. 
Player state: ${JSON.stringify(params.playerState || {})}. 
Relationship score: ${params.relationshipScore || 0}.
Provide an atmospheric, personalized debrief acknowledging the player's history, their recent actions, and their codename. Ensure the tone matches their success status. Return JSON with key 'debrief' (string).`;
                        break;
                    case 'generateResponse':
                        prompt = `A player sent a message to their handler '${params.handler}': "${params.playerInput}".
Conversation history: ${JSON.stringify(params.conversationHistory || [])}.
Critical mission available: ${params.isCriticalAvailable}. Active mission: ${params.activeMissionType}. 
Provide a short, highly atmospheric, cyberpunk-themed response acknowledging their prompt and referencing their active status. The handler is a professional.
Return JSON with key 'response' (string).`;
                        break;
                    case 'generateRivalDialogue':
                        prompt = `Generate dialogue from a rival hacker persona '${params.persona}'. Player codename: '${params.codename || 'Unknown'}'. 
Relationship score: ${params.relationshipScore} (-100 to 100).
Recent conversation history: ${JSON.stringify(params.conversationHistory || [])}.
Player just said: "${params.playerResponse || ''}".
Based on the player's choices and relationship score, provide a highly personalized, cyberpunk-themed response acknowledging their prior actions or conversation.
Return JSON with keys: 'response' (string), 'isFinalMessage' (boolean, true if conversation should end based on sentiment), 'relationshipScoreChange' (number, positive if impressed, negative if angry/taunting).`;
                        break;
                    case 'evaluateContact':
                        prompt = `A player replied to a contact/handler ('${params.contactType}') with: "${params.playerResponse}". 
Player state: ${JSON.stringify(params.playerState || {})}.
Relationship score: ${params.relationshipScore} (-100 to 100).
Recent conversation history: ${JSON.stringify(params.conversationHistory || [])}.
Respond naturally maintaining the contact's persona. Take past context from the conversation history into account.
Return JSON with keys: 'didAccept' (boolean, whether the player's sentiment is accepted/positive), 'contactResponse' (string, atmospheric reply), 'isFinished' (boolean, usually true), 'relationshipScoreChange' (number).`;
                        break;
                    case 'generateSocialEngineering':
                        prompt = `Generate a social engineering target scenario in a cyberpunk corp. Return JSON with keys: 'targetDossier' (object with 'name', 'jobTitle', 'personality', 'motivation', 'vulnerability'), 'missionObjective' (string, what the player must get them to do), 'playerRole' (string, the cover identity the player assumes), 'openingLine' (string, the player's starting message).`;
                        break;
                    case 'evaluateSocialEngineering':
                        prompt = `A player says: "${params.playerInput}" to target ${JSON.stringify(params.targetDossier)}.
Conversation history: ${JSON.stringify(params.conversationHistory || [])}.
Did they exploit the vulnerability or ask for the objective effectively? Give a realistic, atmospheric response based on the dialogue so far.
Return JSON with keys: 'success' (boolean), 'isFinished' (boolean, true if succeeded or failed fatally), 'targetResponse' (string).`;
                        break;
                    case 'generateProactiveMessage':
                        prompt = `Act as '${params.npcName}' (a ${params.npcType} in a cyberpunk world).
Player state: ${JSON.stringify(params.playerState || {})}.
Relationship score: ${params.relationshipScore} (-100 to 100).
Generate a short, unprompted proactive message reaching out to the player. It could be a greeting, a joke about recent missions, checking in, or commenting on their status.
Maintain very strict character grounding. You are NOT an AI assistant, you are ${params.npcName}. Do NOT break character.
Return JSON with key 'text' (string).`;
                        break;
                }

                if (prompt) {
                    const response = await ai.models.generateContent({
                        model: 'gemini-3.1-flash-lite',
                        contents: prompt,
                        config: {
                            systemInstruction: sysPrompt,
                            responseMimeType: "application/json"
                        }
                    });
                    
                    const jsonStr = response.text?.trim() || '{}';
                    const json = JSON.parse(jsonStr);
                    
                    // Map generic JSON output to expected application formats
                    if (action === 'generateDebrief' && json.debrief) {
                        result = json.debrief;
                    } else if (action === 'generateResponse' && json.response) {
                        result = json.response;
                    } else {
                        result = json;
                    }
                }
            } catch (e) {
                console.error("Gemini failed, falling back to local procedural engine:", e);
                result = null;
            }
        }
        
        // Fallback to local procedural generation if Gemini wasn't used or failed
        if (!result) {
            // Artificial delay for local engine
            await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

            switch (action) {
                case 'generateMission':
                    result = generateNarrative(params.type, params.character, params.playerState);
                    break;
                case 'generateDebrief':
                    result = generateDebrief(params.handler, params.missionType, params.wasSuccess, params.playerState);
                    break;
                case 'generateResponse':
                    result = generateCannedResponse(params.handler, params.isCriticalAvailable, params.activeMissionType);
                    break;
                case 'generateRivalDialogue':
                    result = generateRivalResponse(params.persona, params.codename, params.relationshipScore, params.playerResponse);
                    break;
                case 'evaluateContact':
                    result = generateContactEvaluation(params.contactType, params.playerResponse, params.relationshipScore);
                    break;
                case 'generateSocialEngineering':
                    result = generateSocialEngineeringContent();
                    break;
                case 'evaluateSocialEngineering':
                    result = evaluateSocialEngineeringResponse(params.playerInput, params.targetDossier);
                    break;
                case 'generateProactiveMessage':
                    result = { text: "Just doing a routine ping. Keep a low profile." };
                    break;
                default:
                    result = "ERROR: Unknown narrative action.";
            }
        }

        setIsGenerating(false);
        return result;
    }, []);

    return {
        isGenerating,
        callLocalEngine
    };
}