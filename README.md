# Mini Dungeon Explorer - Full-Stack Game Template

A substantially complete and functional 2D/3D dungeon explorer game built with a modern full-stack web technology. This project serves as a template for creating grid-based games with advanced features like procedural generation, special weapon systems, boss mechanics, and integrated audio.

## 🎮 Game Features

- **Procedural Dungeon Generation**: Every level is dynamically generated with varying layouts of rooms, corridors, and doors.
- **Classic Gameplay Mechanics**:
  - **Exploration**: Navigate through dungeons to find treasures and keys.
  - **Combat**: Defeat enemies (Goblins and Skeletons) to clear levels.
  - **Progression**: Advance through increasingly difficult levels.
- **Boss System**: Encounter powerful bosses every 3 levels with unique health pools and movement patterns.
- **Special Weapon Arsenal**:
  - 🏹 **Bow**: Ranged attack in a straight line (up to 5 tiles).
  - 💣 **Bombs**: Area-of-effect damage to adjacent tiles.
  - 🪓 **Axe**: High-damage melee attack (3x damage).
- **Training Mode (Arsenal)**: A special level (Level 99) where you can test all weapons against training dummies and a high-HP boss.
- **Cross-Platform Controls**: Seamless support for both Keyboard (WASD/Arrows/Space) and Mobile (Swipe to move, Double-tap to attack).
- **Audio Experience**: Immersive background ambience and reactive sound effects for combat, collection, and UI interactions.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js with TypeScript.
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) for high-performance game state handling.
- **Rendering**: 
  - **Primary**: High-performance 2D Grid rendering via React components.
  - **Secondary**: Three.js integration ([React Three Fiber](https://github.com/pmndrs/react-three-fiber)) for potential 3D scene expansion (includes 3D `Map` and `Player` components).
- **Styling**: Tailwind CSS & Lucide Icons.
- **Animations**: Framer Motion & GSAP.
- **Audio**: Howler.js for robust sound management.

### Backend
- **Server**: Node.js with Express.js.
- **Database ORM**: [Drizzle ORM](https://orm.drizzle.team/).
- **Database**: PostgreSQL (configured for Neon DB).
- **Authentication**: Passport.js with Local Strategy.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or later recommended)
- npm or yarn

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application
To start the development server:
```bash
npm run dev
```
This will start both the Express backend and the Vite frontend. Access the game at `http://localhost:5173`.

### Database Setup
To push the schema to your database:
```bash
npm run db:push
```

## 📂 Project Structure

- `client/src/components/game/`: Core game components (Player, Map, UI, Effects).
- `client/src/lib/stores/`: Zustand stores for game logic (`useDungeon.tsx`) and audio (`useAudio.tsx`).
- `client/src/hooks/`: Custom hooks for input handling (keyboard/touch).
- `server/`: Express server logic and API routes.
- `shared/`: Shared TypeScript schemas and types (Drizzle).

## 🗺️ Visual Legend
- 🟦 **↑/→/↓/←**: The Player (arrow indicates orientation).
- 🟨 **T**: Treasure (Collect all to finish regular levels).
- 🟥 **G/S**: Enemies (Goblins/Skeletons).
- 🟥 **B**: Boss (Defeat to unlock special weapons).
- 🟫 **□**: Door (Connects rooms).
- ⬛ **■**: Wall (Impessable terrain).

---
*Created as a full-stack three.js game template.*
