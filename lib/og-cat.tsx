// Pixel-art black cat loafing on the window's top edge. Silhouette '#', eyes 'e';
// a bone outline is added around it automatically.
const ART = [
  "..#...#...............",
  "..##.##...............",
  "..#######.............",
  ".#########............",
  ".#e##e###.............",
  ".#########....#####...",
  "..#################...",
  "..##################..",
  "..###################.",
  "..####################",
  "....................##",
  "....................##",
  "...................##.",
  ".................###..",
];
export const CAT_P = 6;   // pixel size
export const CAT_BASE = 10; // rows above the window edge
export function Cat({x, edgeY}: {x: number; edgeY: number}) {
  const P = CAT_P, H = ART.length + 2, W = ART[0].length + 2;
  const at = (r: number, c: number) => (ART[r - 1]?.[c - 1] ?? ".");
  const rects: any[] = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ch = at(r, c);
    let fill = "";
    if (ch === "#") fill = "#000";
    else if (ch === "e") fill = "#ff5d8f";
    else if ([[0,1],[1,0],[0,-1],[-1,0]].some(([dr, dc]) => at(r + dr, c + dc) !== ".")) fill = "#eadfcb";
    if (fill) rects.push(<rect key={`${r}-${c}`} x={c * P} y={r * P} width={P} height={P} fill={fill} />);
  }
  return (
    <svg width={W * P} height={H * P} viewBox={`0 0 ${W * P} ${H * P}`}
      style={{position: "absolute", left: x, top: edgeY - (CAT_BASE + 1) * P}}>
      {rects}
    </svg>
  );
}
