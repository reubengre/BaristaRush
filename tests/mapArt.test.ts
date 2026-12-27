import { it, expect } from "vitest";
import { CampaignGraph } from "../src/campaign/CampaignGraph";
import { trail } from "../src/ui/MapArt";
it("connects every campaign unlock to its marker with a curved path", () => {
  for (const parent of CampaignGraph)
    for (const node of CampaignGraph) {
      const secret = parent.secretUnlockTarget === node.id;
      if (!secret && !node.requires.includes(parent.id)) continue;
      const svg = trail(parent, node, secret, false);
      expect(svg).not.toContain("undefined");
      expect(svg).toMatch(/ [CQ] /);
      expect(svg).toContain(` ${node.mapX} ${node.mapY}"`);
    }
});
