import type { Style } from "./styles";

/**
 * v1 caption: a simple template. Prompt 3 replaces this with a Claude API call
 * that writes a witty Traditional Chinese caption.
 */
export async function makeCaption(style: Style): Promise<string | null> {
  return `今天的我，${style.name} 版本。`;
}
