# Technical Architecture Plan

## 1. Frontend (Expo / React Native)
### Stack
*   **Framework:** Expo (React Native)
*   **Language:** TypeScript
*   **State Management:** Zustand (Global store for User, Game, Settings).
*   **Animations:** React Native Reanimated (Shared Element Transitions, Drag & Drop).
*   **Gestures:** React Native Gesture Handler.
*   **Offline Data:** Expo SQLite (storing quiz progress, local high scores).

### Key Modules
1.  **GameEngine (`src/game`):** 
    *   Pure logic class/functions for grid manipulation.
    *   Collision detection.
    *   Line clearing algorithms.
2.  **EducationalEngine (`src/education`):**
    *   SRS (Spaced Repetition System) algorithm (SuperMemo-2 simplified).
    *   Content loader.
3.  **UI System (`src/components`):**
    *   `Grid`: Renders the board.
    *   `Block`: Draggable component.
    *   `QuizOverlay`: Modal for rapid questions.

## 2. Backend (FastAPI + MongoDB)
### Stack
*   **API:** FastAPI
*   **DB:** MongoDB (Atlas/Container)
*   **Auth:** Custom JWT or simple Device ID for MVP.

### Endpoints
*   `POST /api/auth/login`: Register/Login.
*   `GET /api/sync`: Sync local progress to cloud.
*   `POST /api/sync`: Push local progress.
*   `GET /api/leaderboard`: Global rankings.
*   `GET /api/config`: Remote config for game balance.

## 3. Data Models
### Local (SQLite)
*   `User`: { id, name, gems, high_score }
*   `Card`: { id, question, answers[], correct_idx, next_review_ts, ease_factor }

### Remote (MongoDB)
*   `users`: Matches local.
*   `leaderboards`: Aggregated scores.

## 4. Development Phases
1.  **Core Game:** Grid, Blocks, Drag/Drop logic.
2.  **UI Shell:** Menu, Game Screen, Game Over.
3.  **Edu Layer:** Quiz data structure, Overlay UI.
4.  **Backend:** Sync and Leaderboard.
5.  **Polish:** Animations, Haptics, Sounds.
