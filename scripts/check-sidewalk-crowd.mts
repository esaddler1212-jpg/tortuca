import { CITY_HUBS } from '../drive-world/src/city-map-registry.ts';
import {
  onHubRoadDeck,
  onHubSidewalk,
  sidewalkRepelFromRoad
} from '../drive-world/src/street-utils.ts';

const hub = CITY_HUBS.find((h) => h.id === 'sf-downtown');
if (!hub) {
  console.error('missing sf hub');
  process.exit(1);
}

let sidewalkHits = 0;
for (let i = 0; i < 500; i++) {
  const x = hub.centerX + (Math.random() * 2 - 1) * hub.radiusM * 0.85;
  const z = hub.centerZ + (Math.random() * 2 - 1) * hub.radiusM * 0.85;
  if (onHubSidewalk(x, z, hub)) sidewalkHits++;
  if (onHubRoadDeck(x, z, hub) && onHubSidewalk(x, z, hub)) {
    console.error('road/sidewalk overlap', x, z);
    process.exit(1);
  }
}
if (sidewalkHits < 20) {
  console.error('too few sidewalk samples', sidewalkHits);
  process.exit(1);
}

const push = sidewalkRepelFromRoad(hub.centerX, hub.centerZ, hub);
if (!Number.isFinite(push.x) || !Number.isFinite(push.z)) {
  console.error('bad repel');
  process.exit(1);
}

console.log('check-sidewalk-crowd: ok');