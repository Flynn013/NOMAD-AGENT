# NOMAD AGENT: Game Design Document

**Version:** 1.0  
**Genre:** Geolocation-based Narrative RPG  
**Platform:** Web (PWA Optimized)  
**Vision:** A world where the player's physical environment is transformed into a tactical battlefield of corporate espionage, state-sponsored sabotage, and underground rebellion.

---

## 1. Core Gameplay Loop
The player's journey follows a continuous cycle of preparation, execution, and advancement:
1.  **Scan:** Initiate a Pulse Scan to reveal regional network nodes.
2.  **Navigate:** Physically travel to node coordinates or mission objectives.
3.  **Interact:** Engage in specialized minigames to secure assets or neutralize targets.
4.  **Reward:** Collect Crypto, XP, Blueprint Fragments, and Secured Packages.
5.  **Advance:** Spend Skill Points (SP) in specialized trees and use the Safe House R&D Lab to craft/upgrade hardware.

---

## 2. Factions & Allegiance
Players must align themselves with one of three primary powers. Allegiance is fluid; failures or betrayals can trigger "Faction Offers" from rival handlers.

*   **The Network (Order):** A clandestine state agency maintaining global stability.
    *   *Handler:* ORACLE
    *   *Style:* Professional, efficient, tactical.
*   **The Collective (Control):** A ruthless mega-corporation seeking total market dominance.
    *   *Handler:* ECHO
    *   *Style:* Calculation, liquidation, dominance.
*   **The Runners (Chaos):** A decentralized network of hacktivists and mercenaries.
    *   *Handler:* CR4SH
    *   *Style:* Rebellion, disruption, survival.

---

## 3. Mission System
Missions are generated based on the player's chosen **Mission Range** (Rapid, Short, Medium, Long).

### Mission Types
*   **Elimination:** Neutralize a target via the **Reaction Game**.
*   **Sabotage:** Deploy an EMP via the **Keypad Memorization** game.
*   **Acquisition:** Secure high-value packages via the **Tile-Merge (2048)** lock.
*   **Infiltration:** Breach terminals via the **Password Likeness** game.
*   **Network Attack/Breach:** Multi-stage **CLI Terminal** sequences.
*   **Extraction:** Physical terminal access requiring file retrieval.
*   **Advanced Ops:** Housecleaning (Assault), Mainframe Blackout, Liquidation, and Reconnaissance.
*   **Heists (Level 5+):** High-stakes, three-stage operations with massive payouts.

---

## 4. Map Nodes & Exploration
The map populates with persistent and emergent nodes:
*   **Resource Drop:** Yields Crypto and Scrap.
*   **Intel Point:** Yields XP, Components, and Lore Files.
*   **Hidden Stash:** Yields high-tier resources and rare Motherboards.
*   **Rival Agent:** Triggers a combat encounter (Reaction Game) or a Hack (Acquisition).
*   **Strongholds:** Challenging multi-node structures requiring the disabling of sub-nodes before the central core can be assaulted.

---

## 5. Player Progression & Skills
### Leveling System
XP is earned through all interactions. Leveling up grants Skill Points (SP) and increases resource yield.

### Skill Trees
*   **Stealth:** Enhances range, reduces detection, and unlocks the **Optical Cloak** Ultimate.
*   **Tech:** Optimizes resource collection, drone efficiency, and unlocks the **Overclock Protocol** Ultimate.
*   **Hacking:** Boosts decryption success, currency gain, and unlocks the **Crypto Multiplier** Ultimate.
*   **Ghost (Endgame):** Unlocks after mastering core trees. Offers reality-bending mastery perks.

---

## 6. Equipment & R&D
The player manages a complex loadout:
*   **Primary Weapon:** "The Silencer" (upgradeable via tiers) or crafted **Prototypes** (e.g., Ghostfire SMG).
*   **System Mods:** Active/Passive chips providing major gameplay shifts (e.g., Scavenger Core).
*   **Tactical Gear:** Passive buffs (e.g., Signal Scrambler, Auto-Splicer).
*   **Gadgets:** Limited-use active items (e.g., Flashbangs, Data Spikes).

### Workshop / R&D Lab
*   **Recycler:** Break down gear to reclaim materials and **learn weapon buffs** (e.g., Liquidator, Deadeye).
*   **Fabricator:** Build custom weapons using learned chassis and schematics.

---

## 7. The Safe House
Safe Houses are player-established zones of immunity (45m radius). Inside, advanced systems become operational:
*   **Decryption Platform:** Analyze Secured Packages and recompile Corrupted Data.
*   **Drone Bay:** Deploy Recon Drones to remotely collect nodes within range.
*   **Quantum Computer:** Remotely execute hacking missions across the map.
*   **CyberLab:** Recruit "The Doctor" to install powerful **Cybernetic Augments** (Cranial, Ocular, Skeletal, Subdermal).

---

## 8. Narrative Systems
*   **Rival/Nemesis:** A persistent AI enemy that taunts the player via secure comms and can "intercept" active missions to increase difficulty.
*   **Lore Files:** Collectible data fragments that reveal the backstory of the city and its factions.
*   **Agent Handler AI:** A generative chat interface for tactical advice and narrative context.

---

## 9. Technical Architecture
*   **Frontend:** Next.js (App Router), React, Tailwind CSS.
*   **UI Components:** ShadCN (Radix UI).
*   **State Management:** Custom React Context Providers (PlayerState, MissionState, MapContext).
*   **Backend/Persistence:** Firebase Auth (Authentication), Firestore (Planned for Cloud Sync), LocalStorage (Persistence).
*   **APIs:** Leaflet (Map Rendering), OSRM (Road Snapping and Route Generation).