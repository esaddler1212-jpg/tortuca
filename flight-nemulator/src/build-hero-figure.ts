import { Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';

/** Couch-readable hero when GLB is slow or missing — not a single stretched box. */
export function attachProceduralHeroFigure(
  app: AppBase,
  parent: Entity,
  tint: [number, number, number],
  heroId: string
): Entity {
  const root = new Entity('hero-figure');
  parent.addChild(root);

  const mkMat = (dr: number, dg: number, db: number, em = 0.12, gloss = 0.38) => {
    const m = new StandardMaterial();
    m.diffuse = new Color(
      Math.min(1, tint[0] + dr),
      Math.min(1, tint[1] + dg),
      Math.min(1, tint[2] + db)
    );
    m.emissive = new Color(tint[0] * em, tint[1] * em, tint[2] * em);
    m.emissiveIntensity = em > 0.2 ? 0.85 : 0.45;
    m.metalness = 0.12;
    m.gloss = gloss;
    m.update();
    return m;
  };

  const bodyMat = mkMat(0.05, 0.05, 0.08);
  const trimMat = mkMat(0.25, 0.25, 0.28, 0.35, 0.62);
  const skinMat = mkMat(0.35, 0.22, 0.12, 0.08, 0.32);

  const torso = new Entity('fig-torso');
  torso.setLocalScale(0.72, 1.05, 0.42);
  torso.setLocalPosition(0, 0.2, 0);
  torso.addComponent('render', { type: 'capsule', material: bodyMat });
  root.addChild(torso);

  const emblem = new Entity('fig-emblem');
  emblem.setLocalScale(0.28, 0.28, 0.06);
  emblem.setLocalPosition(0, 0.45, 0.24);
  const emMat = mkMat(0.5, 0.45, 0.1, 0.65, 0.8);
  emMat.emissive = new Color(0.95, 0.82, 0.2);
  emMat.emissiveIntensity = heroId === 'solar-apex' ? 1.1 : 0.7;
  emMat.update();
  emblem.addComponent('render', { type: 'box', material: emMat });
  torso.addChild(emblem);

  const head = new Entity('fig-head');
  head.setLocalScale(0.38, 0.38, 0.38);
  head.setLocalPosition(0, 0.92, 0.04);
  head.addComponent('render', { type: 'sphere', material: skinMat });
  root.addChild(head);

  const hair = new Entity('fig-hair');
  hair.setLocalScale(0.42, 0.18, 0.4);
  hair.setLocalPosition(0, 1.08, -0.02);
  hair.addComponent('render', { type: 'box', material: trimMat });
  root.addChild(hair);

  for (const side of [-1, 1] as const) {
    const arm = new Entity(`fig-arm-${side}`);
    arm.setLocalScale(0.22, 0.78, 0.22);
    arm.setLocalPosition(side * 0.46, 0.28, 0);
    arm.setLocalEulerAngles(0, 0, side * -12);
    arm.addComponent('render', { type: 'capsule', material: bodyMat });
    root.addChild(arm);
  }

  for (const side of [-1, 1] as const) {
    const leg = new Entity(`fig-leg-${side}`);
    leg.setLocalScale(0.26, 0.92, 0.28);
    leg.setLocalPosition(side * 0.22, -0.62, 0.02);
    leg.addComponent('render', { type: 'capsule', material: bodyMat });
    root.addChild(leg);
    const boot = new Entity(`fig-boot-${side}`);
    boot.setLocalScale(0.32, 0.2, 0.4);
    boot.setLocalPosition(0, -0.48, 0.06);
    boot.addComponent('render', { type: 'box', material: trimMat });
    leg.addChild(boot);
  }

  return root;
}