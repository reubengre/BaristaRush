import * as pastryalley from "../levels/district1/pastry-alley";
import * as patiopromenade from "../levels/district1/patio-promenade";
import * as cloudbar from "../levels/district1/cloud-bar";
import * as espressosquare from "../levels/district1/espresso-square";
import * as loadingdock from "../levels/district2/loading-dock";
import * as beansilos from "../levels/district2/bean-silos";
import * as pressureline from "../levels/district2/pressure-line";
import * as steamvault from "../levels/district2/steam-vault";
import * as coppercrown from "../levels/district2/copper-crown";
import * as tidemarket from "../levels/district3/tide-market";
import * as drydock from "../levels/district3/drydock";
import * as foghornquay from "../levels/district3/foghorn-quay";
import * as undertow from "../levels/district3/undertow";
import * as midnightferry from "../levels/district3/midnight-ferry";
import * as brassascent from "../levels/district4/brass-ascent";
import * as sunsetturbines from "../levels/district4/sunset-turbines";
import * as emeraldspan from "../levels/district4/emerald-span";
import * as overdrivevault from "../levels/district4/overdrive-vault";
import * as reservesummit from "../levels/district4/reserve-summit";
import { morningRush, originalMorningRush } from "../levels/morningRush";
import type { Stage } from "../levels/course";
const morningDetails = {
  theme: "market",
  totalBeans: 36,
  totalGoldenCups: 3,
} as const;
const definitions = [
  {
    title: "Morning Rush",
    level: {
      ...morningRush,
      ...morningDetails,
      legacy: { ...originalMorningRush, ...morningDetails },
    },
  },
  pastryalley,
  patiopromenade,
  cloudbar,
  espressosquare,
  loadingdock,
  beansilos,
  pressureline,
  steamvault,
  coppercrown,
  tidemarket,
  drydock,
  foghornquay,
  undertow,
  midnightferry,
  brassascent,
  sunsetturbines,
  emeraldspan,
  overdrivevault,
  reservesummit,
];
export const legacyStages = new Map(
  definitions.map(({ level }) => [level.id, level.legacy]),
);
export const stages: readonly { title: string; level: Stage }[] =
  definitions.map(({ title, level: { legacy, ...level } }) => ({
    title,
    level,
  }));
export const StageRegistry = new Map(
  stages.map(({ level }) => [level.id, level]),
);
