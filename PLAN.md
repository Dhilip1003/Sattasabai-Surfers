PLAN.md: Sattasabai Surfers
1. Game Concept & Core Loop
Theme: A satirical political endless runner set in Tamil Nadu.

The Surfer: Udhayanidhi Stalin (rendered as a minimalist vector/pixel figure with a signature DMK red-and-black scarf).

The Cop: CM Vijay (rendered as a sleek, fast-moving cop figure chasing closely from the left edge of the screen).

The Loop: Udhayanidhi runs continuously to the right, dodging political obstacles and collecting "voter tokens." CM Vijay chases him; if Udhayanidhi trips or hits too many obstacles, Vijay catches him, resulting in a "Game Over (Alliance Broken)" screen. The game never ends; speed increases over time.

2. Mechanics & Controls
Movement: 2D Side-scroller. The player stays relatively fixed on the X-axis (left side) while the background and obstacles scroll left.

Controls: * Spacebar or Up Arrow / Tap: Jump

Down Arrow / Hold down: Duck/Slide

Health/Chase System: * A "Distance Meter" tracks how close CM Vijay is.

Hitting a minor obstacle slows Udhayanidhi down, bringing Vijay closer.

Hitting a major obstacle (like a brick wall) results in an instant catch.

Collecting specific power-ups (like a "Mic" or "Manifesto") boosts speed and pushes Vijay back.

3. Visuals & Minimalist Art Style
To keep development incredibly fast and avoid dealing with complex image assets, we will use Canvas 2D shapes with striking color palettes:

Udhayanidhi (Player): A red-and-black themed rectangle/capsule avatar.

CM Vijay (Chaser): A khaki-and-khaki or cinematic khaki-suited block chasing from the left.

Obstacles:

Banners/Cutouts: Tall vertical blocks you must duck under.

Potholes/Barricades: Low blocks you must jump over.

Background: Multi-layered parallax scrolling (minimalist silhouettes of Chennai Central, flyovers, and palm trees) to simulate fast motion.

4. Architecture & File Structure
Plaintext
sattasabai-surfers/
├── index.html      # Game viewport and HUD (Score, Distance)
├── style.css       # Arcade-style styling and minimalist layout
├── game.js         # Core game loop, physics, and state management
├── player.js       # Player (Udhayanidhi) physics, jumping, ducking
├── chaser.js       # Cop (Vijay) AI behavior and distance tracking
└── obstacles.js    # Spawning logic for barricades and tokens
5. Step-by-Step Development Roadmap
Phase 1: The Physics Sandbox
[ ] Setup index.html canvas and basic CSS centering.

[ ] Code the standard game loop using requestAnimationFrame.

[ ] Implement Player physics (Gravity, Jump velocity, Ducking state).

Phase 2: The Chase & The Obstacles
[ ] Create an obstacle spawner that rolls random blocks (High/Low) across the screen.

[ ] Render CM Vijay on the left edge. Connect his X-position to the player's performance.

[ ] Implement AABB (Axis-Aligned Bounding Box) collision detection.

Phase 3: Score & Polishing
[ ] Add a score counter based on distance traveled.

[ ] Add "Voter Tokens" (yellow circles) to collect for bonus points.

[ ] Add game state management (Start Screen -> Playing -> Caught/Game Over -> Restart).