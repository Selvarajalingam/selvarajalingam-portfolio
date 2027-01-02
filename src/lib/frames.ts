/** A filmed object is one file: its WebP frames one after another. A WebP begins with its own length, so no index is needed. */
export function splitFrames(data: ArrayBuffer) {
  const view = new DataView(data); const frames: ArrayBuffer[] = [];
  for (let at = 0; at + 12 <= data.byteLength;) { if (view.getUint32(at) !== 0x52494646) break; const end = at + 8 + view.getUint32(at + 4, true); frames.push(data.slice(at, end)); at = end; }
  return frames;
}

/** Loads such a file as images that are ready to draw. `free` gives their memory back. */
export async function loadFrames(src: string) {
  const response = await fetch(src); if (!response.ok) throw new Error(`No frames at ${src}`);
  const urls = splitFrames(await response.arrayBuffer()).map((frame) => URL.createObjectURL(new Blob([frame], { type: "image/webp" })));
  const images = await Promise.all(urls.map(async (url) => { const image = new Image(); image.src = url; await image.decode(); return image; }));
  return { images, free: () => urls.forEach((url) => URL.revokeObjectURL(url)) };
}
