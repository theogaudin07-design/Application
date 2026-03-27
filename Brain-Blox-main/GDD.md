# Game Design Document: Block Blast Education

## 1. Core Concept
A premium block puzzle game combining addictive gameplay with micro-learning. 
**Hook:** "Play to learn, learn to play."
**Genre:** Puzzle / Educational
**Target Audience:** Casual gamers, students, lifelong learners.

## 2. Gameplay Mechanics
### Core Loop
1.  **Spawn:** 3 random block shapes appear at the bottom.
2.  **Drag:** Player drags a shape onto the 8x8 grid.
3.  **Place:** Valid placement locks the block.
4.  **Clear:** Filling a row or column clears it, scoring points.
5.  **Combo:** Clearing multiple lines or consecutive clears triggers "Combo Mode".
6.  **Game Over:** No space for remaining blocks.

### The Educational Twist (Micro-Learning)
*   **Trigger:** Occurs on high-value events (Combos, clearing specific "Knowledge Blocks", or filling a progress bar).
*   **Interaction:** A flashcard or QCM pops up instantly.
    *   *Example:* "Capital of France?" -> [Paris] [Lyon]
*   **Reward:** Correct answer clears random blocks, gives a "Second Chance" item, or multiplier.
*   **Flow:** Must be < 3 seconds interaction.

## 3. Progression & Meta
*   **Themes:** Biology, History, Languages.
*   **Spaced Repetition:** The game tracks which questions you missed and resurfaces them.
*   **Leagues:** Weekly leaderboards based on Score + Knowledge Points.

## 4. Monetization
*   **Ads:** Rewarded Video (Revive after Game Over).
*   **IAP:** Unlock "Medical Theme", "Coding Theme". Remove Ads.
*   **Subscription:** "Brainiac Pass" (All themes, detailed stats).

## 5. UI/UX Style
*   **Visuals:** Minimalist, clean, rounded corners. "Cartoon" polish but not childish.
*   **Colors:** Pastel palettes that change with themes.
*   **Feedback:** Haptic feedback on placement. Juicy animations on clear.

## 6. Content (MVP Theme: General Knowledge)
*   50 Questions.
*   Format: Question, 2-4 Options, Correct Index, Explanation.
