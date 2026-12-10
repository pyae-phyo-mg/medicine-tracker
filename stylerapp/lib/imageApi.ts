import OpenAI, { toFile } from "openai";
import sharp from "sharp";

/** Sends the photo + style prompt to OpenAI's image edit API and returns the redrawn image bytes. */
export async function redraw(photoPng: Buffer, prompt: string): Promise<Buffer> {
  // Local testing without an API key: MOCK_IMAGE_API=1 returns a tinted copy of the photo.
  if (process.env.MOCK_IMAGE_API === "1") {
    return sharp(photoPng).modulate({ saturation: 0.2 }).tint("#c9a36b").png().toBuffer();
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set on the server.");

  const client = new OpenAI({ apiKey });
  const res = await client.images.edit({
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
    image: await toFile(photoPng, "photo.png", { type: "image/png" }),
    prompt,
    size: "1536x1024",
    n: 1,
  });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) throw new Error("The image API returned no image.");
  return Buffer.from(b64, "base64");
}
