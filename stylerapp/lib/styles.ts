export type Style = {
  id: string;
  name: string;
  description: string;
  prompt: string;
};

/**
 * True-Eyes rule — appended to every style prompt so the redrawn faces keep the
 * real eyes and expressions from the uploaded photo.
 */
export const TRUE_EYES_RULE =
  "TRUE-EYES RULE: every person's eyes and facial expression must match the uploaded photo exactly — same eye shape, openness, gaze direction and emotion. No droopy, lazy, half-closed or deadpan eyes.";

/**
 * Starter library (3 styles). These prompts are PLACEHOLDERS until the real
 * prompts from emerson-style-prompt-list.md are pasted in (Prompt 2 loads all 26).
 */
export const STYLES: Style[] = [
  {
    id: "marker-caricature",
    name: "Marker Caricature",
    description: "Bold marker lines, playful exaggeration, bright flat colours.",
    prompt: `Redraw this exact photo as a hand-drawn marker caricature: bold black alcohol-marker outlines, lightly exaggerated proportions (slightly bigger heads, expressive features), flat bright marker fills with visible streaks, white paper background texture. Keep the same people, poses, clothing, composition and background layout as the photo. ${TRUE_EYES_RULE}`,
  },
  {
    id: "heta-uma-watercolor",
    name: "Heta-uma Watercolor",
    description: "Charmingly clumsy 'bad-good' Japanese doodle with soft watercolour.",
    prompt: `Redraw this exact photo in Japanese heta-uma style: deliberately naive, wobbly pencil lines, simplified shapes, loose watercolour washes that bleed past the lines, warm pastel palette, lots of white paper. Keep the same people, poses, clothing, composition and background layout as the photo. ${TRUE_EYES_RULE}`,
  },
  {
    id: "sumi-ink-handscroll",
    name: "Sumi-ink Handscroll",
    description: "Monochrome brush-and-ink painting on aged paper, East Asian scroll feel.",
    prompt: `Redraw this exact photo as a sumi-e ink painting on an aged paper handscroll: expressive black brush strokes of varying wetness, ink-wash gradients, generous empty space, a small red seal stamp in a corner. Keep the same people, poses, clothing, composition and background layout as the photo. ${TRUE_EYES_RULE}`,
  },
];

export function getStyle(id: string): Style | undefined {
  return STYLES.find((s) => s.id === id);
}

/** Client-safe view of a style (no prompt text sent to the browser). */
export type StyleSummary = Pick<Style, "id" | "name" | "description">;
export const STYLE_SUMMARIES: StyleSummary[] = STYLES.map(({ id, name, description }) => ({ id, name, description }));
