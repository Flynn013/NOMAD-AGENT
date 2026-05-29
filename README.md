# NOMAD AGENT

Nomad Agent is a high-immersion, geolocation-based narrative RPG. It transforms your physical environment into a tactical battlefield of corporate espionage, state-sponsored sabotage, and underground rebellion.

## 🚀 Vision
A world where real-world movement translates to in-game progress. Secure data, neutralize targets, and build your reputation within three distinct factions competing for control of the digital frontier.

## 🛠 Tech Stack
- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **UI Components:** [Shadcn UI](https://ui.shadcn.com/) / [Radix UI](https://www.radix-ui.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **State Management:** Custom React Context (Player & Mission State)
- **Backend:** Firebase (Auth, Firestore for sync)
- **Local Intelligence:** Client-side Procedural Narrative Engine
- **Map:** Leaflet with OSRM integration for road-snapping
- **PWA:** Next-PWA for offline and mobile-first experience

## 🕹 Key Features
- **Real-time GPS Mapping:** Physical movement is tracked on a specialized tactical map.
- **Local Narrative Engine:** zero-cost, client-side AI simulations for mission briefings and character interactions.
- **Specialized Minigames:** Engaging mechanics for decryption, infiltration, and tactical combat.
- **Safe House System:** Establish secure zones at your physical location to unlock advanced R&D and Cybernetics.
- **Deep Progression:** Multiple skill trees, weapon customization, and faction-specific perks.

## 🏁 Getting Started

### Prerequisites
- Node.js 18+
- NPM or PNPM

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Flynn013/Nomad-Agent.git
   cd Nomad-Agent
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## 📖 Documentation
Detailed game design information and system mechanics can be found in `docs/GDD.md`.

## 📄 License
Private Repository. All rights reserved.