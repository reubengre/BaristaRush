export const districts = [
  {
    id: 1,
    name: "Espresso Quarter",
    theme: "market",
    edge: "#fff0be",
    tile: "#aa6243",
    shade: "#684039",
    accent: "#78dca2",
  },
  {
    id: 2,
    name: "The Copper Roastery",
    theme: "roastery",
    edge: "#ffce86",
    tile: "#a54d25",
    shade: "#412329",
    accent: "#ff994a",
  },
  {
    id: 3,
    name: "Foghorn Harbor",
    theme: "docks",
    edge: "#b8f2e4",
    tile: "#316477",
    shade: "#192c47",
    accent: "#5ce0e2",
  },
  {
    id: 4,
    name: "Summit Turbines",
    theme: "spire",
    edge: "#ffd972",
    tile: "#1c6359",
    shade: "#192739",
    accent: "#f9c750",
  },
] as const;
export type District = (typeof districts)[number];
export type Theme = District["theme"];
