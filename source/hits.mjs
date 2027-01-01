import { keys, make } from "./rig.mjs";

// -- Hits --------------------------------------------------------------------

/** How strong a hit is after each part of its time: sudden, and then slowly back. */
const HIT_SECONDS = 0.6;
const blow = keys([0, [0]], [0.07, [1]], [0.16, [0.85]], [0.38, [0.12]], [HIT_SECONDS, [0]]);
/** What is loose follows a moment later. */
const lag = keys([0, [0]], [0.04, [-0.15]], [0.15, [1]], [0.42, [0.1]], [HIT_SECONDS, [0]]);
const hit = (name, now, late) => make(`hit-${name}`, { part: "hit", seconds: HIT_SECONDS }, (time) => {
  const [[a], [b]] = [blow(time), lag(time)];
  return Object.fromEntries([...Object.entries(now).map(([bone, by]) => [bone, by.map((v) => v * a)]), ...Object.entries(late).map(([bone, by]) => [bone, by.map((v) => v * b)])]);
});
for (const [side, m] of [["left", 1], ["right", -1]]) {
  // Each is about where the hit comes from, so the shoulder goes the other way.
  hit(`shoulder-${side}-front`, { spine: [-5, m * 12, 0], chest: [-7, m * 22, -m * 3], [`${side}Shoulder`]: [0, m * 14, m * 8] }, { neck: [6, -m * 9, 0], head: [8, -m * 13, 0] });
  hit(`shoulder-${side}-back`, { spine: [7, -m * 12, 0], chest: [10, -m * 22, 0], [`${side}Shoulder`]: [0, -m * 16, m * 6] }, { neck: [-9, m * 9, 0], head: [-13, m * 12, 0] });
  hit(`shoulder-${side}-left`, { spine: [2, 0, 9], chest: [4, -5, 14], [`${side}Shoulder`]: [0, 0, m > 0 ? 16 : -8] }, { neck: [0, 0, -9], head: [4, 0, -13] });
  hit(`shoulder-${side}-right`, { spine: [2, 0, -9], chest: [4, 5, -14], [`${side}Shoulder`]: [0, 0, m > 0 ? 8 : -16] }, { neck: [0, 0, 9], head: [4, 0, 13] });
}
hit("head-front", { neck: [-17, 0, 0], head: [-26, 4, 0] }, { spine: [-5, 0, 0], chest: [-9, 0, 0] });
hit("head-back", { neck: [15, 0, 0], head: [24, -4, 0] }, { spine: [6, 0, 0], chest: [9, 0, 0] });
hit("head-left", { neck: [0, -8, 14], head: [4, -18, 20] }, { spine: [0, 0, 4], chest: [2, -4, 8] });
hit("head-right", { neck: [0, 8, -14], head: [4, 18, -20] }, { spine: [0, 0, -4], chest: [2, 4, -8] });
for (const [side, m] of [["left", 1], ["right", -1]]) {
  // Away from there, and bent over it.
  hit(`chest-${side}`, { spine: [3, 0, m * 10], chest: [3, -m * 8, m * 5], [`${side}Shoulder`]: [0, 0, m * -10] }, { neck: [2, 0, -m * 8], head: [5, 0, -m * 12] });
  // The leg gives way under it for a moment, and the body goes down over it.
  hit(`leg-${side}-front`, { [`${side}UpperLeg`]: [-8, 0, 0], [`${side}LowerLeg`]: [26, 0, 0], spine: [9, 0, -m * 5], chest: [8, 0, -m * 5] }, { neck: [4, 0, m * 3], head: [8, 0, m * 5] });
  hit(`leg-${side}-back`, { [`${side}UpperLeg`]: [-20, 0, 0], [`${side}LowerLeg`]: [34, 0, 0], spine: [-7, 0, -m * 6], chest: [-5, 0, -m * 5] }, { neck: [8, 0, m * 3], head: [10, 0, m * 5] });
}
hit("chest-front", { spine: [-12, 0, 0], chest: [-6, 0, 0], leftShoulder: [0, -12, 0], rightShoulder: [0, 12, 0] }, { neck: [12, 0, 0], head: [16, 0, 0] });
hit("chest-back", { spine: [12, 0, 0], chest: [8, 0, 0], leftShoulder: [0, 14, 0], rightShoulder: [0, -14, 0] }, { neck: [-12, 0, 0], head: [-17, 0, 0] });
