import { getStyle } from "@/lib/styles";
import { composeDiptych, toModelInput } from "@/lib/diptych";
import { redraw } from "@/lib/imageApi";
import { saveResult } from "@/lib/storage";
import { makeCaption } from "@/lib/caption";

export const maxDuration = 120;

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png"]);

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Could not read the upload.");
  }

  const photo = form.get("photo");
  const style = getStyle(String(form.get("styleId") ?? ""));
  if (!(photo instanceof File)) return fail(400, "Please upload a photo.");
  if (!TYPES.has(photo.type)) return fail(400, "Only JPG or PNG photos are supported.");
  if (photo.size > MAX_BYTES) return fail(400, "That photo is larger than 10 MB.");
  if (!style) return fail(400, "Please pick a style.");

  const original = Buffer.from(await photo.arrayBuffer());

  let styled: Buffer;
  try {
    styled = await redraw(await toModelInput(original), style.prompt);
  } catch (err) {
    console.error("[generate] image API failed:", err);
    return fail(502, "The image service couldn't redraw your photo right now. Please try again.");
  }

  try {
    // The top panel is always the REAL uploaded photo, never the model's version.
    const diptych = await composeDiptych(original, styled);
    const file = await saveResult(diptych);
    const caption = await makeCaption(style).catch(() => null);
    return Response.json({ imageUrl: `/api/results/${file}`, caption, styleName: style.name });
  } catch (err) {
    console.error("[generate] compositing failed:", err);
    return fail(500, "Something went wrong while building your diptych.");
  }
}
