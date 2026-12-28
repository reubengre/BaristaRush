import type { StageNode, NodeState } from "../campaign/CampaignGraph";

// Control points follow each painting's open spaces. Keys identify the
// two local stage slots, with 0 denoting the road from the previous district.
const bends: Record<string, string>[] = [
  {
    "12": "C 24 72 16 43",
    "23": "C 44 32 40 70",
    "24": "C 39 37 30 20 39 23 Q 48 25",
    "35": "C 69 78 72 37 81 43 Q 91 47",
    "45": "C 62 6 66 31 76 24 Q 86 18",
  },
  {
    "01": "Q 3 32",
    "14": "C 4 90 45 98",
    "12": "C 25 36 14 73",
    "23": "C 45 66 38 35",
    "24": "C 42 82 48 68 60 78 Q 67 85",
    "35": "C 65 18 78 49",
    "45": "C 95 77 76 59 87 48 Q 98 36",
  },
  {
    "01": "Q 3 62",
    "14": "C 7 21 36 4",
    "24": "C 42 44 51 17",
    "12": "C 26 83 13 43",
    "23": "C 43 34 39 70",
    "34": "C 48 43 68 56 64 39 Q 61 28",
    "35": "C 69 84 79 51",
    "45": "C 91 14 78 46",
  },
  {
    "01": "Q 5 90",
    "34": "C 79 72 38 42",
    "12": "C 24 85 16 46",
    "23": "C 43 43 45 78",
    "24": "C 29 26 45 36",
    "35": "C 70 81 80 47 74 42 Q 67 31",
    "45": "C 71 34 72 14 82 22 Q 89 26",
  },
];
export function trail(
  parent: StageNode,
  node: StageNode,
  secret: boolean,
  found: boolean,
) {
  const incoming = parent.districtId !== node.districtId;
  const key =
    (incoming ? "0" : parent.stageNumber.slice(-1)) +
    node.stageNumber.slice(-1);
  const bend = bends[node.districtId - 1][key];
  const start = incoming
    ? `-4 ${node.mapY - 10}`
    : `${parent.mapX} ${parent.mapY}`;
  const d = `M ${start} ${bend} ${node.mapX} ${node.mapY}`;
  const wood = node.theme === "docks";
  const color = secret
    ? "#ffce54"
    : found
      ? "#86e9ae"
      : wood
        ? "#ce9053"
        : "#e7bb80";
  const line = (width: number, stroke: string, dash = "") =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" ${dash ? 'stroke-dasharray="' + dash + '"' : ""}/>`;
  return `<g fill="none">${line(20, "#211519b8")}${line(16, "#844a30")}${line(14, color)}${line(12, wood ? "#5b321f" : "#ab7444", wood ? "2 6" : "1.5 10")}${line(3, secret ? "#fff4af" : found ? "#19594a" : "#fff2c8", found ? "" : "4 9")}</g>`;
}

const emblems = {
  locked:
    '<path d="M-6 1V-5a6 6 0 0 1 12 0V1" fill="none" stroke="#fff2cd" stroke-width="4"/><rect x="-10" y="-2" width="20" height="14" rx="3"/><path d="M-2 2h4v6h-4z" fill="#392829" stroke="none"/>',
  available:
    '<path d="M6-6H13Q20 4 7 6H4Z"/><path d="M-12-7H10V0Q10 9 0 9H-2Q-12 9-12 0Z"/><path d="M-14 11H13" stroke="#fff4ca" stroke-width="3"/>',
  cleared_standard: '<path d="M-13 0L-8-5L-3 0L8-11L14-5L-3 12Z"/>',
  cleared_secret:
    '<path d="M0-14L4-5L15-4L7 3L9 14L0 8L-9 14L-7 3L-15-4L-4-5Z"/>',
};
export function cap(status: NodeState, number: string) {
  return `<svg aria-hidden="true" viewBox="0 0 80 84" preserveAspectRatio="xMidYMid meet" stroke="#241b18" stroke-width="3" stroke-linejoin="round">
 <ellipse cx="40" cy="71" rx="37" ry="10" fill="#160e0b88" stroke="none"/>
 <rect x="5" y="24" width="70" height="50" rx="21" fill="#784427"/>
 <rect x="5" y="20" width="70" height="48" rx="21" fill="#da8d3b"/>
 <circle cx="40" cy="36" r="34" fill="#ffdb7b"/>
 <circle cx="40" cy="36" r="28" fill="var(--enamel)"/>
 <path d="M18 32Q22 13 40 13" fill="none" stroke="#fff6cc88" stroke-width="3"/>
 <g transform="translate(40 31)" stroke-width="2" fill="#fff0ba">${emblems[status]}</g>
 <path d="M5 47H75V67L69 72H11L5 67Z" fill="#332022"/>
 <path d="M8 50H72M11 69H69" stroke="#ffcb69" stroke-width="2"/>
 <text x="40" y="66" text-anchor="middle" stroke="none" fill="#fff4ce" font-size="21" font-family="monospace" font-weight="900">${number}</text></svg>`;
}
