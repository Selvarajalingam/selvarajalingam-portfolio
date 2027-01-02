import Image from "next/image";

const objects = {
  books: { width: 1200, height: 700, alt: "Three cloth-bound books: Python, Java and C" },
  cradle: { width: 1200, height: 700, alt: "Five chalk balls hanging side by side in a steel frame" },
} as const;

/** An object beside a step. The picture is the finished state; BoardScenes plays its frames on the canvas over it. */
export function BoardObject({ name }: { name: keyof typeof objects }) {
  const { width, height, alt } = objects[name];
  return <div className={`obj obj-${name}`} data-reel={name} style={{ aspectRatio: `${width} / ${height}` }}><Image src={`/assets/teach/${name}.webp`} alt={alt} width={width} height={height} sizes="(max-width: 820px) 74vw, 46vw" /><canvas aria-hidden="true" /></div>;
}

/** Research Hub, asleep and awake. */
export function Screens() {
  const size = { width: 1215, height: 753, sizes: "(max-width: 820px) 50vw, 41vw" };
  return <div className="obj screens" data-wake=""><i aria-hidden="true" /><Image src="/assets/teach/screens-off.webp" alt="" {...size} /><Image src="/assets/projects/research-hub/devices.webp" alt="Research Hub on a laptop and a phone" {...size} /></div>;
}

/** Fully lit is finished, partly lit is still going on. The words beside it say the same, so it is decoration. */
export function StudySphere({ finished }: { finished: boolean }) {
  return <span className="obj" data-reel="sphere" data-to={finished ? 14 : 7} aria-hidden="true" style={{ display: "block", aspectRatio: "1" }}><Image src={`/assets/teach/sphere-${finished ? "lit" : "half"}.webp`} alt="" width={240} height={240} sizes="82px" /><canvas /></span>;
}

/** Words on a strip of yellow paper, which BoardScenes rolls out behind them. The dark copy of the words shows only where the paper is. */
export function Highlighted({ children }: { children: string }) { return <span className="noted" data-strip="" data-text={children}><i aria-hidden="true" />{children}</span>; }
