// Lullock — one place for every number that shapes the night.
// Nothing here is a secret and nothing is fetched: the whole game is tuned from these values.

export const LULLOCK_CANVAS_WIDTH = 960;
export const LULLOCK_CANVAS_HEIGHT = 600;

// The board: eight hollows around the moon, one every 45 degrees, and eight
// lanterns, one for each hollow. A lantern is home when it rests in its own hollow.
export const LULLOCK_SLOT_COUNT = 8;
export const LULLOCK_STEP_DEGREES = 45;
export const LULLOCK_LANTERN_COUNT = 8;

// Where the night begins: each lantern's opening slot. Lantern i belongs in
// hollow i. Some sit a step or two from home, some three away, in both
// directions — so every turn asks the same small question: this lantern,
// which way? Fixed, so every session opens the same way and a screenshot
// can be taken of the same opening, every time.
export const LULLOCK_OPENING_SLOTS = [3, 6, 1, 4, 7, 2, 5, 0];

// A turn is slow on purpose: just under a second of easing, never a snap.
export const LULLOCK_TURN_DURATION_MS = 900;

// Dimming: each settled lantern dims the scene a little. Eight small steps,
// each eased, from a bright opening to a soft dusk the player can still read.
export const LULLOCK_DIM_PER_SETTLED_LANTERN = 0.055;
export const LULLOCK_DIM_FLOOR = 0.56;

// The closing breath: three slow breaths, in for four counts, out for six.
export const LULLOCK_BREATHS_TO_TAKE = 3;
export const LULLOCK_BREATH_IN_MS = 4000;
export const LULLOCK_BREATH_OUT_MS = 6000;

// Sound starts as a whisper and quiets with the light.
export const LULLOCK_SOUND_START_GAIN = 0.05;
export const LULLOCK_SOUND_END_GAIN = 0.012;
