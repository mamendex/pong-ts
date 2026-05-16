# Pong TS Browser Game Design

## Concept

Turn the current `pong-ts` prototype into a polished browser arcade game called **Neon Rally Pong**: a fast one-player paddle duel where the player survives escalating rallies against a CPU opponent, builds score streaks, and reacts to changing ball behavior.

The existing project already has the right base for this direction:

- Canvas playfield in `src/index.html`
- TypeScript entities for `Game`, `Player`, and `Ball`
- Keyboard input, scoring, CPU movement, pause, and collision logic
- A small code surface that can be improved without changing the whole stack

## Player Fantasy

The player is not just bouncing a ball back. They are defending one side of a neon court, reading the rally, and using paddle timing to send sharper returns. A good point should feel like a tiny duel: anticipate, meet the ball, redirect it, recover.

Primary verbs:

- Move paddle up and down
- Return the ball with timing
- Build rally streaks
- Pause and restart quickly
- Choose difficulty or mode before play

## Core Loop

1. Player starts a match from a simple menu.
2. Ball serves from center after a short countdown.
3. Player and CPU rally until one side misses.
4. Score updates, streak and speed pressure reset or increase.
5. First to a target score wins, then the game shows a rematch/results state.

Target session length: 2 to 5 minutes.

## Modes

### Arcade

Single-player against CPU. First to 7 wins. Ball speed increases after long rallies. CPU gets more accurate by level, but still has readable imperfection.

### Survival

Player has 3 lives. CPU does not score; every miss costs a life. The goal is longest rally score.

### Local Versus

Optional second phase. Player 1 uses `W/S`, Player 2 uses arrow keys. This fits the current `Player` model well once input mapping is generalized.

## Controls

Use action names in code instead of checking raw key codes throughout `Game`.

| Action | Keyboard |
| --- | --- |
| Move up | ArrowUp / W |
| Move down | ArrowDown / S |
| Pause | P / Escape |
| Confirm | Enter / Space |
| Restart | R |

On mobile, add two large edge touch zones or press-and-hold paddle controls. Keep touch controls outside the center playfield.

## Gameplay Systems

### Ball

The current `Ball` already owns position, direction, angle, speed, and collision detection. Expand it with:

- Serve state: waiting, countdown, active
- Speed ramp after each paddle hit
- Max speed cap
- Spin based on paddle movement and hit location
- Trail rendering data, kept separate from simulation state

### Paddle

The current `Player` can become a `Paddle` entity:

- Position, size, velocity, direction
- Human or CPU control mode
- Hit flash color and short impact animation
- Input-driven movement clamped to the court bounds

### CPU

Replace the current wall-bouncing CPU with a readable AI:

- Tracks target ball Y only when ball moves toward it
- Has reaction delay and max speed by difficulty
- Makes small prediction errors so the player can score

### Scoring

Track:

- Player score
- CPU score
- Current rally length
- Best rally
- Match winner
- Game mode

Keep score state outside the renderer so it can be shown in DOM HUD and saved later.

## Architecture

The repo can stay canvas-first and TypeScript-first. A full Phaser migration is optional, but not required for a strong Pong game.

Recommended module shape:

```text
src/
  app.ts
  core/
    Game.ts
    GameState.ts
    Input.ts
    Rules.ts
  entities/
    Ball.ts
    Paddle.ts
  systems/
    CollisionSystem.ts
    CpuSystem.ts
    ScoreSystem.ts
  render/
    CanvasRenderer.ts
  ui/
    Hud.ts
    Menu.ts
  css/
    app.css
```

Key boundary: simulation owns the match state; renderer only draws it. DOM UI owns menus, score labels, buttons, and settings.

## UI Direction

Visual tone: crisp neon sports cabinet, not a generic web page.

Palette:

- Background: near-black `#07090f`
- Court lines: cool gray `#2f3645`
- Player accent: cyan `#36f1ff`
- CPU accent: coral `#ff5a6a`
- Reward accent: amber `#ffd166`

Typography:

- Use a condensed display face for title and score if available.
- Use system sans-serif for menu buttons and small labels.

HUD:

- Top left: player score and rally
- Top right: CPU score and mode
- Bottom left: compact controls hint
- Center playfield remains clear during play
- Pause menu appears as a centered modal only when paused

Avoid putting all text in canvas. Score and menus should move to DOM for readability and easier responsive layout.

## Responsive Layout

Desktop:

- Court uses a fixed aspect ratio, max-width around 900px
- HUD sits around the playfield edges
- Keyboard is primary input

Mobile:

- Canvas scales to viewport width
- Touch controls sit on left/right lower edges
- HUD compresses into compact chips
- Menu buttons are large enough for thumbs

## Audio And Effects

Start with small generated or procedural effects:

- Paddle hit: short high click
- Wall bounce: softer tick
- Score: low pulse
- Match win: short rising tone

Visual effects:

- Ball trail
- Paddle flash on contact
- Court pulse after score
- Subtle screen shake only on long-rally impact or match point

## Implementation Roadmap

### Phase 1: Modern Browser Base

- Add `start`, `dev`, and `build` scripts.
- Replace deprecated Gulp 3 workflow with Vite and current TypeScript.
- Keep canvas rendering and existing game classes during migration.
- Make the canvas responsive with CSS.

### Phase 2: Game State And Input

- Introduce `GameState`.
- Replace keyCode checks with action mapping.
- Add states: menu, serving, playing, paused, roundOver, matchOver.
- Add restart and rematch.

### Phase 3: Better Pong Feel

- Add CPU tracking AI.
- Add ball speed ramp, spin, serve countdown, and hit-location angles.
- Add win condition and survival mode.

### Phase 4: DOM HUD And Menus

- Move score, rally, mode, pause, and match result UI into DOM.
- Keep canvas focused on the court, paddles, ball, lines, and effects.
- Add keyboard and touch controls.

### Phase 5: Polish And Playtest

- Add audio toggles.
- Tune ball speed, paddle size, CPU reaction delay, and score target.
- Playtest desktop and mobile viewports.
- Verify no HUD overlap and no dead input states after pause or restart.

## First Implementation Slice

The best first code slice is small:

1. Modernize to Vite + current TypeScript.
2. Keep the current `Game`, `Ball`, and `Player` behavior working.
3. Add a DOM shell with menu, HUD, and pause overlay.
4. Refactor input into an `Input` module.

That gives the project a real browser-game base while preserving the original Pong prototype as the playable heart.
