import type { Line } from "./StoryTypes";
import type { BossId } from "../entities/Boss";
import { CampaignGraph } from "../campaign/CampaignGraph";

export const scripts = {
  opening_lockout: [
    ["Shon", "Whoa! Every light on the block just went dark!"],
    ["Kieran", "Worse—the main vault’s sealed! Three locks, total lockout."],
    [
      "???",
      "Rise and shine! The city’s shut down until somebody proves they can actually run the morning rush. Break my three locks if you want your coffee back!",
    ],
    [
      "Shon",
      "Well, that’s rude. Looks like we’re going in—take this Whipped Cream Shield to block a hit.",
    ],
    ["Kieran", "Start at District 1. I’ll meet you inside!"],
  ],
  d1_intro: [
    [
      "Shon",
      "Okay, we made it into Espresso Quarter—and the coffee bots are running wild!",
    ],
    [
      "Kieran",
      "Bounce off the striped awnings to get past ’em. Grab a Double Espresso if you need a quick speed boost.",
    ],
  ],
  brief_1_1: [
    ["Shon", "Easy warm-up! Watch for a secret exit up on the high ledge."],
  ],
  brief_1_2: [
    [
      "Kieran",
      "Tight alley ahead. Keep an eye out for bots dropping from above.",
    ],
  ],
  brief_1_3: [
    ["Shon", "All high rooftops and bouncy awnings here. Don’t look down!"],
  ],
  brief_1_4: [
    [
      "Kieran",
      "Nice find! Nobody’s used this old shortcut in ages—weird that the door’s even unlocked.",
    ],
  ],
  brief_1_5: [["Shon", "First lock is right past this square. Almost there!"]],
  boss1_intro: [
    [
      "Gwen",
      "Hold up! That thing’s guarding the lock—and someone hand-built it just to stop us!",
    ],
    [
      "Kieran",
      "Stay off the floor with the awnings. When its lid pops open, Spin Jump right on top!",
    ],
  ],
  boss1_outro: [
    [
      "Gwen",
      "One lock down! Hey—look at that little gold piece that fell off it. Shaped like a crown point...",
    ],
    [
      "Kieran",
      "Creepy. Shon’s holding down Espresso Quarter, so I’m coming with you and Gwen to District 2!",
    ],
  ],
  d2_intro: [
    [
      "Gwen",
      "Phew! Welcome to The Copper Roastery—someone cranked every boiler in here to max.",
    ],
    [
      "Kieran",
      "Catch this Cold Brew Dash. One crisp air-dash per jump—great for steam gaps and cracked crates.",
    ],
  ],
  brief_2_1: [
    [
      "Kieran",
      "Tall climb ahead. Jump, hit your air-dash, and stick the landing!",
    ],
  ],
  brief_2_2: [
    [
      "Gwen",
      "Smash right through those cracked crates. Oh—and watch the lower floor for a sneaky side exit.",
    ],
  ],
  brief_2_3: [
    [
      "Kieran",
      "Wait for the steam vents to stop hissing before you dash through.",
    ],
  ],
  brief_2_4: [
    [
      "Gwen",
      "Fresh footprints in the dust... someone walked through here right before us.",
    ],
  ],
  brief_2_5: [
    [
      "Kieran",
      "Second lock is behind this door. Sounds like a giant train warming up in there!",
    ],
  ],
  boss2_intro: [
    ["Gwen", "Climb the upper ledges before the floor floods with steam!"],
    [
      "Kieran",
      "See that gold stamp on its side? Same mark as Siren! Wait for it to slam the wall, then dash over and Butt-Stomp its hatch!",
    ],
  ],
  boss2_outro: [
    ["???", "Not bad! Most folks don’t get past the heat. Enjoy the fog!"],
    [
      "Gwen",
      "Did they just laugh at us? I’m going back to check the power grid—meet Damien and Duy at District 3!",
    ],
  ],
  d3_intro: [
    [
      "Damien",
      "Hey! You made it to Foghorn Harbor. Careful—the docks are slick and foggy.",
    ],
    [
      "Duy",
      "Here’s a Caramel Bounce boost. Rebound way higher off awnings, and stick to brass walls to wall-jump straight up!",
    ],
  ],
  brief_3_1: [
    [
      "Damien",
      "Test that wall-jump on the first brass pillar so you get the feel for it!",
    ],
  ],
  brief_3_2: [
    [
      "Duy",
      "Bouncy awnings over the water. Keep an eye out for a hidden dock gate.",
    ],
  ],
  brief_3_3: [
    [
      "Damien",
      "Moving boats ahead! Mix your dash and bounce together for the big gaps.",
    ],
  ],
  brief_3_4: [
    [
      "Duy",
      "Secret lower dock... only the top brass crew even knows this path exists.",
    ],
  ],
  brief_3_5: [
    ["Damien", "Last lock is hanging right over the crane. Get ready!"],
  ],
  boss3_intro: [
    [
      "Damien",
      "Great—a grumpy flying crane! Use the crates it drops like stairs!",
    ],
    [
      "Duy",
      "Wait a second—there’s a torn shipping tag on its visor. Signed with full Summit clearance!",
    ],
  ],
  boss3_outro: [
    [
      "Damien",
      "All three locks are broken! The gate at District 4 is wide open!",
    ],
    [
      "Duy",
      "That torn tag had a twin-tailed crest and a five-point crown... Whoever’s up there, they’re waiting for us.",
    ],
  ],
  d4_intro: [
    [
      "Gwen",
      "Caught up with you! Welcome to Summit Turbines—last stretch before the vault.",
    ],
    [
      "Duy",
      "Take this Golden Reserve power-up. Shield, super dash, and mega bounce all in one burst. Use it smartly!",
    ],
  ],
  brief_4_1: [
    [
      "Gwen",
      "Straight up! Wall-jump and dash before the wind pushes you back.",
    ],
  ],
  brief_4_2: [
    [
      "Duy",
      "Giant sky bridges! Hit the center of the awnings and watch for a secret arch.",
    ],
  ],
  brief_4_3: [["Gwen", "Almost at the cathedral doors. Don’t slow down now!"]],
  brief_4_4: [
    [
      "Duy",
      "The private tasting room... only one crown matches all the clues we found.",
    ],
  ],
  brief_4_5: [
    ["Gwen", "There’s the gate. We’re right behind you—let’s open it!"],
  ],
  finale_entry: [
    ["Duy", "Up on the throne... who is that?"],
    [
      "???",
      "Three locks broken. Not bad! I wondered how long it would take you to stop sleepwalking and actually climb.",
    ],
  ],
  finale_reveal: [
    ["Gwen", "Wait a second... Joel?! You locked down the whole city?!"],
    [
      "Joel",
      "Surprise! Half the city sleeps through the morning rush like it’s nothing. So I locked it up to see who actually had the moves! Want the keys back? Come take my crown!",
    ],
  ],
  finale_phase2_shift: [
    ["Joel", "Nice hit! Let’s turn it up a notch!"],
    ["Gwen", "Floor’s flooding! Use the brass pillars and upper bridges!"],
  ],
  finale_defeat: [
    ["Joel", "Whew! Okay, okay—you win! That last jump was awesome."],
    ["Shon", "You locked down four districts just for a giant pop quiz?!"],
    [
      "Joel",
      "Here—unlock the morning rush. Next time, I’ll just order a regular latte.",
    ],
    ["Gwen", "Good idea. Coffee’s on you!"],
  ],
} as const satisfies Record<string, readonly Line[]>;
export type Scene = keyof typeof scripts;
export const intros = {
  siren: ["boss1_intro"],
  express: ["boss2_intro"],
  crate: ["boss3_intro"],
  joel: ["finale_entry", "finale_reveal"],
} as const;
export const outros = {
  siren: "boss1_outro",
  express: "boss2_outro",
  crate: "boss3_outro",
  joel: "finale_defeat",
} as const;
export function entryScenes(id: string, boss?: BossId): readonly Scene[] {
  if (boss) return intros[boss];
  const n = CampaignGraph.find((s) => s.id === id);
  if (!n) return [];
  return [
    "opening_lockout",
    `d${n.districtId}_intro`,
    ("brief_" + n.stageNumber.replace("-", "_")) as Scene,
  ];
}
