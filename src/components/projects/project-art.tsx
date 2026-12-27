/** One drawing per flagship project, all made of circles. `seat` is the circle the ball takes. Illustrative, not product screens. */
function Seat({ x, y, size, className = "" }: { x: number; y: number; size: number; className?: string }) {
  return <i className={`seat ${className}`} aria-hidden="true" style={{ left: `${x / 6}%`, top: `${y / 6}%`, width: `${size / 6}%`, height: `${size / 6}%` }} />;
}
const round = (value: number) => Math.round(value * 10) / 10;

function Slots() {
  const weeks = ["0110100", "1101011", "0111010", "1010110", "0110111", "1101001", "0101110"];
  return <><svg viewBox="0 0 600 600" role="img" aria-label="Drawing: a grid of booked and free slots">{weeks.flatMap((week, row) => [...week].map((booked, column) => row === 2 && column === 4 ? null : <circle key={`${row}-${column}`} cx={48 + column * 84} cy={48 + row * 84} r={booked === "1" ? 33 : 32} fill={booked === "1" ? "#fff" : "none"} stroke={booked === "1" ? undefined : "#fff"} strokeOpacity=".55" strokeWidth="1.5" />))}</svg><Seat x={384} y={216} size={82} /></>;
}

function Network() {
  let inner = [{ x: 300, y: 300 }];
  const rings = ([[108, 7, 17, .2], [192, 12, 12, .05], [280, 19, 8, .12]] as const).map(([radius, count, size, turn]) => {
    const ring = Array.from({ length: count }, (_, i) => {
      const angle = turn + i / count * Math.PI * 2; const x = 300 + Math.cos(angle) * radius; const y = 300 + Math.sin(angle) * radius;
      const near = inner.reduce((best, point) => Math.hypot(point.x - x, point.y - y) < Math.hypot(best.x - x, best.y - y) ? point : best);
      return { x, y, near, size: size * (i % 3 ? 1 : 1.55), fill: i % 4 === 1 ? "#ffc94d" : "#fff" };
    });
    inner = ring; return ring;
  }).flat();
  return <><svg viewBox="0 0 600 600" role="img" aria-label="Drawing: a network of people around one centre"><g stroke="#fff" strokeOpacity=".5" strokeWidth="1.5">{rings.map((node, i) => <path key={i} d={`M${round(node.x)} ${round(node.y)}L${round(node.near.x)} ${round(node.near.y)}`} />)}</g>{rings.map((node, i) => <circle key={i} cx={round(node.x)} cy={round(node.y)} r={round(node.size)} fill={node.fill} />)}</svg><Seat x={300} y={300} size={104} /></>;
}

function Shared() {
  return <><svg viewBox="0 0 600 600" role="img" aria-label="Drawing: two circles sharing a common space"><circle cx="205" cy="300" r="205" fill="#10241a" /><circle cx="395" cy="300" r="205" fill="#f3efdf" /><path d="M300 118.3A205 205 0 0 1 300 481.7A205 205 0 0 1 300 118.3Z" fill="#df7f52" /></svg><Seat x={300} y={300} size={128} /></>;
}

function Water() {
  const wave = (y: number) => `M-300 ${y}${"q37.5 -26 75 0t75 0".repeat(9)}V620H-300Z`;
  return <><svg viewBox="0 0 600 600" role="img" aria-label="Drawing: a circle filling with water"><clipPath id="water"><circle cx="300" cy="300" r="290" /></clipPath><circle cx="300" cy="300" r="290" fill="#fff" /><g clipPath="url(#water)"><path className="wave slow" d={wave(275)} fill="#7cc6e2" /><path className="wave" d={wave(305)} fill="#0a7bb0" /></g></svg><Seat x={330} y={262} size={120} className="bob" /></>;
}

const drawings: Record<string, () => React.ReactNode> = { "research-hub": Slots, "alumni-connect": Network, hearth: Shared, waterbuddy: Water };
export function hasProjectArt(slug: string) { return slug in drawings; }
export function ProjectArt({ slug }: { slug: string }) { const Drawing = drawings[slug]; return Drawing ? <div className="art"><Drawing /></div> : null; }
