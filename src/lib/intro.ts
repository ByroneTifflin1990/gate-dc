// Shared timing between the landing intro and the hero, so the hero's ring starts drawing
// as the intro lifts away. Times are performance.now() milliseconds.
export const intro = {
  endsAt: 0,
};
export const INTRO_SKIP_EVENT = "gatedc:intro-skip";
