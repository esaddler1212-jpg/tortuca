import {
  ArcLengthPath,
  advanceSplineLaneFollowers,
  TRAFFIC_CAR_LENGTH_M,
  TRAFFIC_SAFE_GAP_M
} from '../drive-world/src/spline-lane-traffic.ts';

const path = new ArcLengthPath([
  { x: 0, z: 0 },
  { x: 0, z: 200 },
  { x: 50, z: 200 }
]);

const followers = [
  {
    s: 10,
    speed: 18,
    desiredSpeed: 22,
    lengthM: TRAFFIC_CAR_LENGTH_M
  },
  {
    s: 30,
    speed: 24,
    desiredSpeed: 26,
    lengthM: TRAFFIC_CAR_LENGTH_M
  }
];

const minSep = TRAFFIC_CAR_LENGTH_M + TRAFFIC_SAFE_GAP_M;

for (let step = 0; step < 240; step++) {
  advanceSplineLaneFollowers(followers, path, 1 / 60, { loop: false, minGapM: TRAFFIC_SAFE_GAP_M });
  const sorted = [...followers].sort((a, b) => a.s - b.s);
  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1]!.s - sorted[i]!.s;
    if (gap < minSep - 0.05) {
      console.error('overlap gap', gap, 'at step', step);
      process.exit(1);
    }
  }
}

const loopPath = new ArcLengthPath([
  { x: 0, z: 0 },
  { x: 100, z: 0 },
  { x: 100, z: 100 },
  { x: 0, z: 100 },
  { x: 0, z: 0 }
]);
const loopCars = [
  { s: 0, speed: 8, desiredSpeed: 9, lengthM: TRAFFIC_CAR_LENGTH_M },
  { s: 40, speed: 10, desiredSpeed: 11, lengthM: TRAFFIC_CAR_LENGTH_M }
];
for (let step = 0; step < 400; step++) {
  advanceSplineLaneFollowers(loopCars, loopPath, 1 / 60, { loop: true, minGapM: TRAFFIC_SAFE_GAP_M });
  const sorted = [...loopCars].sort((a, b) => a.s - b.s);
  for (let i = 0; i < sorted.length; i++) {
    const car = sorted[i]!;
    const lead = sorted[(i + 1) % sorted.length]!;
    let gap = lead.s - car.s;
    if (gap <= 0) gap += loopPath.totalLength;
    if (gap < minSep - 0.05) {
      console.error('loop overlap gap', gap, 'at step', step);
      process.exit(1);
    }
  }
}

console.log('spline-lane-traffic gap check ok');