# **App Name**: Nomad Agent

## Core Features:

- Real-time GPS Mapping: Render player's current physical location on in-game map with consistent updates. Handle location jitter and GPS drift gracefully.
- Node Population Engine: Dense filling of map with nodes of four types: Resource Drops (Items, Currency), Intel Points (Lore, Story Fragments), Mission Points (Start, Waypoint, End), Hidden Stashes (Rare Gear, Blueprints).
- Node Interaction Mechanics: Interaction Trigger Radius: 5 meters (default). Interaction Actions: Collect/activate node when within radius; supports multiple interaction types (collect, scan, decrypt, interrogate as needed).
- Proximity & Notifications: Proximity Notifications: Audio and visual cue when within 50 meters of untargeted Resource Drop or Intel Point to encourage exploration. Optional: Tuning for accessibility and different device capabilities (vibration, haptics, audio cues).
- Map Navigation & UI: Navigation Pathing: Visual path/line from player's location to current objective. Map Zoom/Pan: Pinch-to-zoom and drag-to-pan; smooth and responsive on mobile. Layers: Optional map layers (satellite, terrain, POI markers, mission markers).
- Decryption Package System: Source: Decryption Packages acquired from 10% of Resource Drops and 100% of Hidden Stashes. Mechanic: Upon entering 5m interaction radius, player gains a Secured Package and is prompted to begin decryption in the Agent Handler chat.
- Decryption Minigame: Difficulty/Tiers: Level 1, Level 2, Level 3 determine message length, cipher complexity, and time limit. Time Limits: Level 1 5 minutes; Level 3 15 minutes (example indicates 5 min for Level 1, 15 min for Level 3; ensure consistency with actual spec). Mechanics: Six-digit Access Code sequence shown rapidly; player must input correctly within time window.
- Progression System: Earn Skill Points to invest in Stealth/Tech/Hacking trees. Skill tree unlocks grant tangible map/nav and reward bonuses. Skills influence interaction range, scouting radius, drop yields, repair costs, and minigame dynamics
- Data Persistence: Server-side state for mission progress, node statuses, and user progression. Client-side caching with periodic refresh tokens
- Procedural Mission Generation: AI (Oracle) will maintain a database of key player choices and actions, creating a persistent story. The game is played across Operations (long story arcs) composed of many Missions (single tasks).
- Agent Inventory System: The Agent's inventory will be streamlined for rapid use and customization, centered around three main functional areas: Weapon Platform, Gear Slots (x2), Mod Slot (x1), and Logistics (Back-end).
- Safe House System: Players can establish safe houses at geo-locations, granting immunity from attacks, as well as decryption and training advantages.
- Faction Alignment System: A player's choices and actions impact their faction allegiance, which determines the missions and story arcs they will encounter.
- Agent Onboarding: Players select a codename and starting allegiance which dictate their gameplay and story arc.

## Style Guidelines:

- Black and white color scheme, reminiscent of a DOS system.
- Use a monospaced font for all text to evoke a command-line interface.
- Minimalist design with a focus on functionality and data display.
- Use simple, geometric icons to represent different elements.