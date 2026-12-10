import { readResult } from "@/lib/storage";


// Serves files from public/results. Files added to /public after `next build`
// are not served by `next start`, so results go through this route instead.
export async function GET(_req: Request, ctx: RouteContext<"/api/results/[file]">) {
  const { file } = await ctx.params;
  const data = await readResult(file);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.endsWith(".png") ? "image/png" : "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
