import { Vec3, type Entity } from 'playcanvas';

export type CinematicCameraState = {
  position: Vec3;
  lookAt: Vec3;
};

/** Third-person flight cam: behind-shoulder, look ahead (reference: cinematic superhero fly-in). */
export function tickCinematicFlightCamera(
  camera: Entity,
  state: CinematicCameraState,
  pos: Vec3,
  forward: Vec3,
  speedKmh: number,
  boosting: boolean,
  shake: Vec3,
  dt: number
): void {
  const fwd = forward.clone();
  if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, 1);
  else fwd.normalize();

  const right = new Vec3(-fwd.z, 0, fwd.x);
  if (right.lengthSq() > 1e-6) right.normalize();

  const backDist = 11 + Math.min(speedKmh / 70, 14);
  const upOff = 2.2 + Math.min(speedKmh / 100, 5);
  const shoulder = 1.1;

  const camTarget = new Vec3(
    pos.x - fwd.x * backDist + right.x * shoulder + shake.x,
    pos.y + upOff + shake.y * 0.35,
    pos.z - fwd.z * backDist + right.z * shoulder + shake.z
  );

  const diveBias = pos.y > 80 && fwd.y < -0.25 && boosting ? 18 : 0;
  const lookTarget = new Vec3(
    pos.x + fwd.x * 72 + right.x * 4,
    pos.y + fwd.y * 40 + 3 - diveBias,
    pos.z + fwd.z * 72 + right.z * 4
  );

  const smooth = 1 - Math.exp(-10 * dt);
  state.position.set(
    state.position.x + (camTarget.x - state.position.x) * smooth,
    state.position.y + (camTarget.y - state.position.y) * smooth,
    state.position.z + (camTarget.z - state.position.z) * smooth
  );
  state.lookAt.set(
    state.lookAt.x + (lookTarget.x - state.lookAt.x) * smooth,
    state.lookAt.y + (lookTarget.y - state.lookAt.y) * smooth,
    state.lookAt.z + (lookTarget.z - state.lookAt.z) * smooth
  );

  camera.setPosition(state.position);
  camera.lookAt(state.lookAt);

  const cam = camera.camera;
  if (cam) {
    cam.fov = 56 + Math.min(speedKmh / 45, 22) + (boosting ? 7 : 0);
  }
}