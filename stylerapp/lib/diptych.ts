import sharp from "sharp";

// 4:5 vertical canvas: two stacked panels with a thin white divider.
export const CANVAS_W = 1080;
export const CANVAS_H = 1350;
export const DIVIDER = 8;
export const PANEL_H = (CANVAS_H - DIVIDER) / 2; // 671

/** Crop/resize the uploaded photo to the panel's aspect so the model redraws exactly what the top panel shows. */
export async function toPanel(input: Buffer, width = CANVAS_W, height = PANEL_H): Promise<Buffer> {
  return sharp(input).rotate().resize(width, height, { fit: "cover", position: "attention" }).png().toBuffer();
}

/** Larger copy at the same aspect for the image model (API landscape size is 1536x1024). */
export async function toModelInput(input: Buffer): Promise<Buffer> {
  return sharp(input).rotate().resize(1536, Math.round((1536 * PANEL_H) / CANVAS_W), { fit: "cover", position: "attention" }).png().toBuffer();
}

export async function composeDiptych(original: Buffer, styled: Buffer): Promise<Buffer> {
  const top = await toPanel(original);
  const bottom = await sharp(styled).resize(CANVAS_W, PANEL_H, { fit: "cover" }).png().toBuffer();
  return sharp({ create: { width: CANVAS_W, height: CANVAS_H, channels: 3, background: "#ffffff" } })
    .composite([
      { input: top, top: 0, left: 0 },
      { input: bottom, top: PANEL_H + DIVIDER, left: 0 },
    ])
    .jpeg({ quality: 90 })
    .toBuffer();
}
