import type { Line } from "./StoryTypes";
export const scripts = {
  opening: [
    [
      "Shon",
      "Six o’clock. Forty cups on the counter. And every tap in town pours decaf.",
    ],
    [
      "Shon",
      "Three brass seals have shut the North Tower. Reach each district, then take on its boss here in any order.",
    ],
    [
      "Duy",
      "I checked the archive. Someone borrowed the master roast recipe last night.",
    ],
  ],
  express: [
    [
      "Kieran",
      "My cart’s gone wild! Jump its charge. When the hatch turns green, land on top.",
    ],
  ],
  crate: [
    [
      "Damien",
      "Ride out the steam on a pallet. Move when you see a drop mark, then stomp the green hatch.",
    ],
  ],
  siren: [
    [
      "Gwen",
      "Watch the three landing marks. After a slam, hit the green switch with a spin jump or dive from an awning!",
    ],
  ],
  expressWin: [
    [
      "Kieran",
      "That dent in the pressure lever… only one custom wrench in the city leaves a star like that.",
    ],
  ],
  crateWin: [
    [
      "Damien",
      "Every sack went north. Same signature on every slip. Just a big looping J.",
    ],
  ],
  sirenWin: [
    [
      "Gwen",
      "I heard the head roaster whistling through the speakers. That mic is inside the Boiler King!",
    ],
  ],
  joel: [
    [
      "Duy",
      "All three seals are broken. Look up! The Boiler King’s crown is opening.",
    ],
    [
      "Joel",
      "Surprise! One perfect roast for the entire city. I just need another turn of the dial…",
    ],
    [
      "Shon",
      "Joel, you’ve redlined the boiler! Break his overdrive crown before the pipes burst.",
    ],
  ],
  joelWin: [
    [
      "Joel",
      "Three shifts without a break. I thought I could make the machine do it all. Here’s the key.",
    ],
    ["Shon", "Pressure’s steady. The taps are running espresso again."],
    ["Gwen", "First round’s on Joel. Next shift’s on us!"],
  ],
} as const satisfies Record<string, readonly Line[]>;
export type Scene = keyof typeof scripts;
