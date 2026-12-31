import * as THREE from 'three';
import { CharacterId, PowerUpType, TrainStyle } from '../game/types';
import { ProceduralTextures } from './textures';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  shoeL: THREE.Mesh;
  shoeR: THREE.Mesh;
  ponytail?: THREE.Group;
  cape?: THREE.Group;
  jetpack?: THREE.Group;
  shield?: THREE.Mesh;
  defaultShoeColor: number;
}

const TRAIN_COLORS: Record<
  TrainStyle,
  { body: number; stripe: number; roof: number; bumper: number; glow: number }
> = {
  blue: { body: 0x1e6fd9, stripe: 0xfef3c7, roof: 0x0f766e, bumper: 0xf59e0b, glow: 0x38bdf8 },
  yellow: { body: 0xeab308, stripe: 0x1e293b, roof: 0xfef9c3, bumper: 0x111827, glow: 0xfde047 },
  crimson: { body: 0xd62848, stripe: 0xfacc15, roof: 0x9f1239, bumper: 0xfef08a, glow: 0xfb7185 },
  metro: { body: 0x0d9488, stripe: 0xfb923c, roof: 0x155e75, bumper: 0xfde047, glow: 0x2dd4bf },
};

export function createRunnerRig(who: CharacterId): CharacterRig {
  const isBabita = who === 'babita';
  const isPrincess = who === 'princess';
  const isKim = who === 'kim';
  const isSnowman = who === 'snowman';
  const isBeanie = who === 'beanie_girl';
  const isNinja = who === 'ninja';
  const isAlien = who === 'alien';

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinColor = isSnowman
    ? 0xf8fafc
    : isAlien
    ? 0x4ade80
    : isPrincess
    ? 0xf2bf99
    : isKim || isBeanie
    ? 0xf1c29b
    : isNinja
    ? 0xd9a074
    : 0xe3a878;

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: isSnowman ? 0.34 : isAlien ? 0.28 : 0.52,
    metalness: isAlien ? 0.14 : 0.02,
    emissive: isAlien ? 0x16a34a : 0x000000,
    emissiveIntensity: isAlien ? 0.18 : 0,
  });

  const hairColor = isKim
    ? 0xd9480f
    : isBeanie
    ? 0x4a2c1d
    : isNinja
    ? 0x111827
    : isPrincess
    ? 0x2b1510
    : 0x1f1410;

  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.58,
    metalness: 0.08,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xb45309,
    emissiveIntensity: 0.28,
    metalness: 0.92,
    roughness: 0.16,
  });

  const jacketColor = isPrincess
    ? 0xf43f97
    : isBabita
    ? 0xfacc15
    : isKim
    ? 0x0ea5e9
    : isSnowman
    ? 0xf1f5f9
    : isBeanie
    ? 0xa855f7
    : isNinja
    ? 0x18181b
    : isAlien
    ? 0x4338ca
    : 0xf97316;

  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: isSnowman ? 0.3 : isNinja ? 0.72 : isAlien ? 0.28 : 0.44,
    metalness: isAlien ? 0.52 : isPrincess ? 0.18 : 0.08,
  });

  const pantColor = isPrincess
    ? 0xfbcfe8
    : isBabita
    ? 0x1d4ed8
    : isKim
    ? 0x1e3a8a
    : isSnowman
    ? 0xe2e8f0
    : isBeanie
    ? 0xf43f5e
    : isNinja
    ? 0x09090b
    : isAlien
    ? 0x312e81
    : 0x1e293b;

  const pantMat = new THREE.MeshStandardMaterial({
    color: pantColor,
    roughness: isSnowman ? 0.36 : isAlien ? 0.3 : 0.68,
    metalness: isAlien ? 0.45 : 0.04,
  });

  const defaultShoeColor = isPrincess
    ? 0xf59e0b
    : isBabita
    ? 0xef4444
    : isKim
    ? 0xef4444
    : isSnowman
    ? 0x38bdf8
    : isBeanie
    ? 0xfb7185
    : isNinja
    ? 0xdc2626
    : isAlien
    ? 0x22d3ee
    : 0x0ea5e9;

  const shoeMat = new THREE.MeshStandardMaterial({
    color: defaultShoeColor,
    roughness: isPrincess || isAlien ? 0.24 : 0.38,
    metalness: isPrincess || isAlien ? 0.52 : 0.15,
    emissive: isAlien ? 0x0891b2 : 0x000000,
    emissiveIntensity: isAlien ? 0.35 : 0,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.06,
    roughness: 0.6,
    metalness: 0.02,
  });

  // Grounded contact shadow disc right at feet
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 20),
    new THREE.MeshBasicMaterial({
      color: 0x050914,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.04;
  root.add(shadowDisc);

  let cape: THREE.Group | undefined;
  let ponytail: THREE.Group | undefined;

  if (isSnowman) {
    // Cozy round Frosty Snowman 2-sphere body!
    const lowerBall = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 18), jacketMat);
    lowerBall.position.y = 0.68;
    lowerBall.castShadow = true;
    bodyGroup.add(lowerBall);

    const midBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), jacketMat);
    midBall.position.y = 1.32;
    midBall.castShadow = true;
    bodyGroup.add(midBall);

    // Coal buttons down the chest
    const coalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    for (const by of [1.18, 1.36, 1.52]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), coalMat);
      btn.position.set(0, by, -0.39);
      bodyGroup.add(btn);
    }

    // Bright red knitted winter scarf & trailing ribbon tail
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 });
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 20), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.66;
    bodyGroup.add(scarf);

    cape = new THREE.Group();
    cape.position.set(0.18, 1.64, 0.24);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.06), scarfMat);
    tail.position.set(0, -0.28, 0.06);
    cape.add(tail);
    bodyGroup.add(cape);
  } else {
    // Rounded sporty torso jacket / royal bodice / ninja tunic / alien suit
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(isPrincess ? 0.27 : 0.32, isPrincess ? 0.24 : 0.29, 0.84, 16),
      jacketMat
    );
    torso.scale.set(1.08, 1, 0.68);
    torso.position.y = 1.24;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Crisp shoulder yoke for HD silhouette readability
    const shoulders = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.2, 0.46, 6, 12),
      jacketMat
    );
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.set(0, 1.56, 0);
    shoulders.scale.set(1, 1, 0.78);
    shoulders.castShadow = true;
    bodyGroup.add(shoulders);

    if (isPrincess) {
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 22), goldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.08, 0.78, 1);
      belt.position.y = 0.88;
      bodyGroup.add(belt);

      const skirtMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.38, metalness: 0.14 });
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.64, 0.58, 22), skirtMat);
      skirt.position.y = 0.62;
      skirt.castShadow = true;
      bodyGroup.add(skirt);

      const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.045, 10, 28), goldMat);
      hemTrim.rotation.x = Math.PI / 2;
      hemTrim.position.y = 0.35;
      bodyGroup.add(hemTrim);

      cape = new THREE.Group();
      cape.position.set(0, 1.62, 0.21);
      const capeMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.48, side: THREE.DoubleSide });
      const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.06, 0.05), capeMat);
      capeMesh.position.set(0, -0.5, 0.08);
      capeMesh.rotation.x = 0.22;
      capeMesh.castShadow = true;
      cape.add(capeMesh);
      const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.07), goldMat);
      capeTrim.position.set(0, -1.0, 0.19);
      cape.add(capeTrim);
      bodyGroup.add(cape);
    } else if (isBabita) {
      const pocket = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.24, 0.09),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.54 })
      );
      pocket.position.set(0, 1.0, 0.21);
      bodyGroup.add(pocket);

      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.1, 10, 18), jacketMat);
      hood.rotation.x = Math.PI * 0.42;
      hood.position.set(0, 1.66, -0.06);
      bodyGroup.add(hood);

      const backpack = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.52, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42, metalness: 0.12 })
      );
      backpack.position.set(0, 1.24, 0.26);
      backpack.castShadow = true;
      bodyGroup.add(backpack);

      const zipStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.07, 0.19),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35 })
      );
      zipStripe.position.set(0, 1.38, 0.27);
      bodyGroup.add(zipStripe);
    } else if (isKim) {
      // Stylish teal scarf & sporty white varsity jacket stripe
      const scarfMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 });
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 10, 18), scarfMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 1.66;
      bodyGroup.add(scarf);

      const chestBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.18, 0.44),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      chestBand.position.set(0, 1.32, 0);
      bodyGroup.add(chestBand);

      cape = new THREE.Group();
      cape.position.set(-0.16, 1.64, 0.24);
      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.05), scarfMat);
      scarfTail.position.set(0, -0.26, 0.05);
      cape.add(scarfTail);
      bodyGroup.add(cape);
    } else if (isBeanie) {
      // Cozy violet knit sweater with pastel pink stripe & cute heart backpack
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.16, 0.44),
        new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.55 })
      );
      stripe.position.set(0, 1.28, 0);
      bodyGroup.add(stripe);

      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.46, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.45 })
      );
      bag.position.set(0, 1.22, 0.25);
      bodyGroup.add(bag);
    } else if (isNinja) {
      // Crimson shinobi sash + twin fluttering headband tails + diagonal katana hilt
      const sashMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.46), sashMat);
      sash.position.set(0, 0.94, 0);
      bodyGroup.add(sash);

      const sheath = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1.15, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.28 })
      );
      sheath.position.set(0, 1.34, 0.28);
      sheath.rotation.z = 0.68;
      bodyGroup.add(sheath);

      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8), goldMat);
      hilt.position.set(0.36, 1.78, 0.28);
      hilt.rotation.z = 0.68;
      bodyGroup.add(hilt);

      cape = new THREE.Group();
      cape.position.set(0, 1.88, 0.26);
      for (const ox of [-0.08, 0.08]) {
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.04), sashMat);
        tail.position.set(ox, -0.38, 0.08);
        tail.rotation.z = ox < 0 ? 0.18 : -0.18;
        cape.add(tail);
      }
      bodyGroup.add(cape);
    } else if (isAlien) {
      // Futuristic metallic chest core with glowing cyan ring
      const chest = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.24, 0.44),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.22 })
      );
      chest.position.set(0, 1.3, 0);
      bodyGroup.add(chest);

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x06b6d4,
          emissiveIntensity: 1.5,
          roughness: 0.1,
        })
      );
      core.position.set(0, 1.32, 0.23);
      bodyGroup.add(core);
    } else {
      // Gynu sporty denim vest + orange sleeves + cool cyan headphones + back badge
      const vest = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.22, 0.46),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.18 })
      );
      vest.position.set(0, 1.3, 0);
      bodyGroup.add(vest);

      const badge = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.26, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xca8a04,
          emissiveIntensity: 0.3,
          roughness: 0.35,
        })
      );
      badge.position.set(0, 1.26, 0.24);
      bodyGroup.add(badge);

      const phoneBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.045, 10, 20, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.6 })
      );
      phoneBand.position.set(0, 1.68, 0);
      phoneBand.rotation.x = Math.PI * 0.42;
      bodyGroup.add(phoneBand);
    }
  }

  // Head group
  const head = new THREE.Group();
  head.position.set(0, isSnowman ? 1.98 : 1.94, 0);
  bodyGroup.add(head);

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(isAlien ? 0.34 : 0.295, 22, 20),
    skinMat
  );
  if (isAlien) cranium.scale.set(1.06, 1.12, 0.96);
  cranium.castShadow = true;
  head.add(cranium);

  // Expressive eyes
  const eyeMat = new THREE.MeshStandardMaterial({
    color: isNinja ? 0xfef08a : 0x0f172a,
    emissive: isNinja ? 0xfacc15 : 0x000000,
    emissiveIntensity: isNinja ? 0.6 : 0,
    roughness: 0.1,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const ex of [-0.095, 0.095]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(isAlien ? 0.085 : 0.036, 10, 10),
      eyeMat
    );
    if (isAlien) eye.scale.set(0.85, 1.35, 0.6);
    eye.position.set(ex * (isAlien ? 1.3 : 1), 0.02, isAlien ? -0.29 : -0.265);
    head.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(isAlien ? 0.022 : 0.012, 6, 6), glintMat);
    glint.position.set(ex * (isAlien ? 1.3 : 1) + 0.012, 0.035, isAlien ? -0.325 : -0.292);
    head.add(glint);
  }

  // Headgear / Hair per character
  if (isSnowman) {
    // Carrot nose + classy black top hat!
    const carrot = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.3, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
    );
    carrot.rotation.x = -Math.PI / 2;
    carrot.position.set(0, -0.02, -0.36);
    head.add(carrot);

    const hatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), hatMat);
    brim.position.y = 0.27;
    head.add(brim);
    const crownHat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.36, 20), hatMat);
    crownHat.position.y = 0.46;
    head.add(crownHat);
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.255, 0.255, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
    );
    ribbon.position.y = 0.33;
    head.add(ribbon);
  } else if (isAlien) {
    // Twin bobbing antennae with glowing electric-cyan orbs!
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.6,
      roughness: 0.1,
    });
    for (const side of [-1, 1]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.36, 8), skinMat);
      stem.position.set(side * 0.18, 0.42, 0);
      stem.rotation.z = -side * 0.35;
      head.add(stem);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), orbMat);
      orb.position.set(side * 0.25, 0.6, 0);
      head.add(orb);
    }
  } else if (isNinja) {
    // Full dark shinobi hood + crimson forehead headband
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.312, 20, 18), jacketMat);
    head.add(hood);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.322, 0.322, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 })
    );
    band.position.y = 0.1;
    head.add(band);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.312, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.rotation.x = -0.22;
    head.add(hairCap);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.278, 16, 14), hairMat);
    backHair.position.set(0, -0.02, 0.09);
    head.add(backHair);

    if (isPrincess) {
      ponytail = new THREE.Group();
      ponytail.position.set(0, 0.08, 0.24);
      const hairCascade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.64, 16), hairMat);
      hairCascade.position.set(0, -0.28, 0.04);
      hairCascade.rotation.x = -0.15;
      ponytail.add(hairCascade);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 10, 20), goldMat);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.set(0, -0.06, 0.02);
      ponytail.add(ribbon);
      head.add(ponytail);

      const crown = new THREE.Group();
      crown.position.set(0, 0.29, 0);
      const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.215, 0.14, 20), goldMat);
      crown.add(crownBand);
      const gemMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.75,
        metalness: 0.5,
        roughness: 0.08,
      });
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, i === 0 ? 0.24 : 0.17, 6), goldMat);
        spike.position.set(Math.sin(ang) * 0.2, i === 0 ? 0.18 : 0.14, Math.cos(ang) * 0.2);
        crown.add(spike);
        if (i % 2 === 0) {
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), gemMat);
          gem.position.set(Math.sin(ang) * 0.22, 0.03, Math.cos(ang) * 0.22);
          crown.add(gem);
        }
      }
      head.add(crown);
    } else if (isBabita || isKim) {
      ponytail = new THREE.Group();
      ponytail.position.set(isKim ? 0.12 : 0, 0.16, 0.26);
      const hairTie = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.036, 10, 16),
        new THREE.MeshStandardMaterial({ color: isKim ? 0x0ea5e9 : 0xf43f5e, roughness: 0.35 })
      );
      ponytail.add(hairTie);
      const tailUpper = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.5, 14), hairMat);
      tailUpper.position.set(0, -0.18, 0.1);
      tailUpper.rotation.x = -Math.PI * 0.72;
      tailUpper.castShadow = true;
      ponytail.add(tailUpper);
      head.add(ponytail);
    } else if (isBeanie) {
      // Cozy pastel pink knitted beanie hat with folded brim & fluffy white pom-pom!
      const beanieMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.78 });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.326, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
        beanieMat
      );
      dome.position.y = 0.04;
      head.add(dome);
      const fold = new THREE.Mesh(
        new THREE.TorusGeometry(0.305, 0.065, 10, 22),
        new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8 })
      );
      fold.rotation.x = Math.PI / 2;
      fold.position.y = 0.1;
      head.add(fold);
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
      );
      pom.position.set(0, 0.4, 0.04);
      head.add(pom);
    } else {
      // Gynu backwards red cap
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.322, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.48 })
      );
      head.add(cap);
      const brim = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.055, 0.26),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      brim.position.set(0, 0.05, 0.3);
      brim.rotation.x = 0.14;
      head.add(brim);
    }
  }

  // Smooth rounded capsule arms (twig arms for Snowman!)
  const makeArm = (x: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, 1.56, 0);
    if (isSnowman) {
      const twig = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.045, 0.56, 8),
        new THREE.MeshStandardMaterial({ color: 0x7c4116, roughness: 0.85 })
      );
      twig.position.y = -0.26;
      g.add(twig);
    } else if (isPrincess) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), jacketMat);
      g.add(puff);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.36, 6, 10), skinMat);
      arm.position.y = -0.26;
      arm.castShadow = true;
      g.add(arm);
    } else {
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 6, 10), jacketMat);
      sleeve.position.y = -0.25;
      sleeve.castShadow = true;
      g.add(sleeve);
    }
    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(isSnowman ? 0.065 : 0.098, 12, 12),
      isSnowman ? new THREE.MeshStandardMaterial({ color: 0x7c4116, roughness: 0.85 }) : skinMat
    );
    hand.position.y = -0.54;
    g.add(hand);
    return g;
  };
  const armL = makeArm(isSnowman ? -0.48 : -0.44);
  const armR = makeArm(isSnowman ? 0.48 : 0.44);
  bodyGroup.add(armL, armR);

  // Smooth capsule legs + high-top sneakers
  const makeLeg = (x: number): { group: THREE.Group; shoe: THREE.Mesh } => {
    const g = new THREE.Group();
    g.position.set(x, 0.82, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.42, 6, 12), pantMat);
    leg.position.y = -0.3;
    leg.castShadow = true;
    g.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.44), shoeMat.clone());
    shoe.position.set(0, -0.68, -0.07);
    shoe.castShadow = true;
    g.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.055, 0.46), soleMat);
    sole.position.set(0, -0.77, -0.07);
    g.add(sole);
    return { group: g, shoe };
  };
  const leftLeg = makeLeg(-0.19);
  const rightLeg = makeLeg(0.19);
  bodyGroup.add(leftLeg.group, rightLeg.group);

  // Jetpack (hidden unless active)
  const jetpack = new THREE.Group();
  jetpack.position.set(0, 1.24, 0.36);
  jetpack.visible = false;
  const packMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.85 });
  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 1.2,
  });
  for (const ox of [-0.14, 0.14]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.68, 16), packMat);
    cyl.position.x = ox;
    jetpack.add(cyl);
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 12), nozzleMat);
    nozzle.position.set(ox, -0.46, 0);
    nozzle.rotation.x = Math.PI;
    jetpack.add(nozzle);
  }
  bodyGroup.add(jetpack);

  // Shield bubble (glossy energy sphere)
  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(1.22, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      roughness: 0.08,
      metalness: 0.2,
    })
  );
  shield.position.y = 1.1;
  shield.visible = false;
  root.add(shield);

  return {
    root,
    bodyGroup,
    head,
    armL,
    armR,
    legL: leftLeg.group,
    legR: rightLeg.group,
    shoeL: leftLeg.shoe,
    shoeR: rightLeg.shoe,
    ponytail,
    cape,
    jetpack,
    shield,
    defaultShoeColor,
  };
}

export function createPoliceRig(): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const khakiMat = new THREE.MeshStandardMaterial({ color: 0xc2a26f, roughness: 0.68 });
  const darkKhakiMat = new THREE.MeshStandardMaterial({ color: 0x8f7245, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc78d5f, roughness: 0.58 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x291a10, roughness: 0.36, metalness: 0.18 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.92 });

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 18),
    new THREE.MeshBasicMaterial({ color: 0x050914, transparent: true, opacity: 0.36, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.04;
  root.add(shadowDisc);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.92, 16), khakiMat);
  torso.scale.set(1.06, 1, 0.68);
  torso.position.y = 1.28;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.52), leatherMat);
  belt.position.y = 0.86;
  bodyGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.54), brassMat);
  buckle.position.y = 0.86;
  bodyGroup.add(buckle);

  const head = new THREE.Group();
  head.position.set(0, 2.02, 0);
  bodyGroup.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 16), skinMat);
  cranium.castShadow = true;
  head.add(cranium);

  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.295, 0.19, 18), darkKhakiMat);
  capTop.position.set(0, 0.24, 0);
  head.add(capTop);
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.08, 18), leatherMat);
  capBand.position.set(0, 0.14, 0);
  head.add(capBand);
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), brassMat);
  badge.position.set(0, 0.23, -0.32);
  head.add(badge);

  const makeArm = (x: number, withBaton: boolean) => {
    const g = new THREE.Group();
    g.position.set(x, 1.62, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.38, 6, 10), khakiMat);
    sleeve.position.y = -0.26;
    sleeve.castShadow = true;
    g.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
    hand.position.y = -0.56;
    g.add(hand);
    if (withBaton) {
      const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.64, 10), leatherMat);
      baton.position.set(0.02, -0.6, -0.26);
      baton.rotation.x = Math.PI * 0.42;
      g.add(baton);
    }
    return g;
  };
  const armL = makeArm(-0.54, false);
  const armR = makeArm(0.54, true);
  bodyGroup.add(armL, armR);

  const makeLeg = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.84, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.42, 6, 10), darkKhakiMat);
    leg.position.y = -0.32;
    leg.castShadow = true;
    g.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.42), leatherMat);
    shoe.position.set(0, -0.7, -0.06);
    g.add(shoe);
    return { group: g, shoe };
  };
  const left = makeLeg(-0.22);
  const right = makeLeg(0.22);
  bodyGroup.add(left.group, right.group);

  return {
    root,
    bodyGroup,
    head,
    armL,
    armR,
    legL: left.group,
    legR: right.group,
    shoeL: left.shoe,
    shoeR: right.shoe,
    defaultShoeColor: 0x291a10,
  };
}

export function createTrainGroup(
  style: TrainStyle,
  length: number,
  isMoving: boolean,
  hasRamp: boolean,
  textures: ProceduralTextures
): THREE.Group {
  const pal = TRAIN_COLORS[style];
  const group = new THREE.Group();

  // Select festive wrapped cargo texture per train style for rich HD roofs
  const roofTex =
    style === 'crimson'
      ? textures.giftRed
      : style === 'metro'
      ? textures.giftTeal
      : textures.giftPink;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: pal.body,
    roughness: 0.28,
    metalness: 0.34,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: pal.stripe,
    emissive: pal.stripe,
    emissiveIntensity: 0.08,
    roughness: 0.32,
    metalness: 0.22,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: 0.38,
    metalness: 0.12,
  });
  const bumperMat = new THREE.MeshStandardMaterial({
    color: pal.bumper,
    roughness: 0.35,
    metalness: 0.4,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    emissive: 0xfde68a,
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.9,
  });
  const bogieMat = new THREE.MeshStandardMaterial({
    color: 0x181f29,
    roughness: 0.72,
    metalness: 0.45,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffce0,
    emissive: isMoving ? 0xffe066 : 0xfbbf24,
    emissiveIntensity: isMoving ? 2.8 : 1.0,
    roughness: 0.1,
  });
  const fairyMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });

  // Segmented festive cargo/train carriage silhouette
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.74, length), bodyMat);
  hull.position.set(0, 1.72, -length / 2);
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // Glowing side accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.36, length + 0.04), stripeMat);
  stripe.position.set(0, 1.48, -length / 2);
  group.add(stripe);

  // Glossy metallic roof base trim
  const roofTrim = new THREE.Mesh(
    new THREE.BoxGeometry(2.48, 0.18, length + 0.1),
    new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.35, metalness: 0.45 })
  );
  roofTrim.position.set(0, 3.01, -length / 2);
  group.add(roofTrim);

  // Colorful gift-wrapped beveled roof deck segments (matching screenshot!)
  const boxSegCount = Math.max(2, Math.floor(length / 4.2));
  const segLen = length / boxSegCount;
  const giftMats = [
    new THREE.MeshStandardMaterial({ map: textures.giftRed, roughness: 0.38, metalness: 0.12 }),
    new THREE.MeshStandardMaterial({ map: textures.giftTeal, roughness: 0.38, metalness: 0.12 }),
    new THREE.MeshStandardMaterial({ map: textures.giftPink, roughness: 0.38, metalness: 0.12 }),
  ];
  for (let i = 0; i < boxSegCount; i++) {
    const z = -(i + 0.5) * segLen;
    const gMat = i === 0 ? roofMat : giftMats[(i + (style === 'crimson' ? 0 : style === 'metro' ? 1 : 2)) % giftMats.length];
    const deckBox = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.22, segLen - 0.14), gMat);
    deckBox.position.set(0, 3.12, z);
    deckBox.receiveShadow = true;
    deckBox.castShadow = true;
    group.add(deckBox);
  }

  // Warm twinkling fairy string lights running along both upper train eaves
  const bulbGeo = new THREE.SphereGeometry(0.08, 6, 6);
  const bulbCount = Math.max(4, Math.floor(length / 2.2));
  for (let i = 0; i < bulbCount; i++) {
    const bz = -0.8 - i * ((length - 1.6) / Math.max(1, bulbCount - 1));
    for (const side of [-1, 1]) {
      const bulb = new THREE.Mesh(bulbGeo, fairyMat);
      bulb.position.set(side * 1.25, 2.86, bz);
      group.add(bulb);
    }
  }

  // Front chrome bumper & cowcatcher detail
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.38, 0.3), bumperMat);
  bumper.position.set(0, 0.54, 0.08);
  group.add(bumper);

  // Curved-feel front windshield with destination glow bar
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.88, 0.1), glassMat);
  windshield.position.set(0, 2.28, 0.03);
  group.add(windshield);

  const destSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.18, 0.11),
    new THREE.MeshBasicMaterial({ color: pal.glow })
  );
  destSign.position.set(0, 2.82, 0.05);
  group.add(destSign);

  // Twin glowing headlights with chrome bezels
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  for (const ox of [-0.74, 0.74]) {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.038, 8, 16), bezelMat);
    bezel.position.set(ox, 1.04, 0.08);
    group.add(bezel);
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(ox, 1.04, 0.05);
    group.add(hl);
  }

  // Volumetric-feel light beam cone on oncoming express trains
  if (isMoving) {
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 9.2, 16, 1, true), coneMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(0, 1.02, 4.6);
    group.add(cone);
  }

  // Bogie chassis & steel wheel housings
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.4, length - 0.8), bogieMat);
  bogie.position.set(0, 0.26, -length / 2);
  group.add(bogie);

  // Warm illuminated passenger windows along both flanks
  const winCount = Math.max(2, Math.floor(length / 3.1));
  for (let i = 0; i < winCount; i++) {
    const z = -1.6 - i * ((length - 3.2) / Math.max(1, winCount - 1));
    for (const side of [-1, 1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 1.48), glassMat);
      win.position.set(side * 1.22, 2.2, z);
      group.add(win);
    }
  }

  // Glowing golden-orange climb ramp for rooftop express!
  if (hasRamp) {
    const rampLen = 5.6;
    const rampGeo = new THREE.BufferGeometry();
    const hw = 1.18;
    const h = 3.18;
    const verts = new Float32Array([
      -hw, 0.02, rampLen, hw, 0.02, rampLen, hw, h, 0,
      -hw, 0.02, rampLen, hw, h, 0, -hw, h, 0,
      -hw, 0, rampLen, -hw, h, 0, -hw, 0, 0,
      hw, 0, rampLen, hw, 0, 0, hw, h, 0,
    ]);
    const uvs = new Float32Array([
      0, 0, 1, 0, 1, 1,
      0, 0, 1, 1, 0, 1,
      0, 0, 1, 1, 1, 0,
      0, 0, 1, 0, 1, 1,
    ]);
    rampGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    rampGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    rampGeo.computeVertexNormals();
    const rampMesh = new THREE.Mesh(
      rampGeo,
      new THREE.MeshStandardMaterial({
        map: textures.rampChevron,
        emissive: 0xd97706,
        emissiveIntensity: 0.16,
        roughness: 0.4,
        metalness: 0.22,
      })
    );
    rampMesh.receiveShadow = true;
    rampMesh.castShadow = true;
    group.add(rampMesh);

    // Bright glowing side guide rails along the ramp so players spot climbable trains instantly
    const railGuideMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.35,
    });
    const railLen = Math.hypot(rampLen, h);
    const railAngle = Math.atan2(h, rampLen);
    for (const side of [-1, 1]) {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, railLen), railGuideMat);
      sideRail.position.set(side * (hw + 0.04), h * 0.5 + 0.11, rampLen * 0.5);
      sideRail.rotation.x = railAngle;
      group.add(sideRail);
    }
    const baseLip = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 0.2, 0.12, 0.34), railGuideMat);
    baseLip.position.set(0, 0.06, rampLen + 0.12);
    group.add(baseLip);
  }

  return group;
}

export function createLowBarrier(textures: ProceduralTextures): THREE.Group {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.72 });
  const boardMat = new THREE.MeshStandardMaterial({ map: textures.barrierRed, roughness: 0.42 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.35, metalness: 0.2 });
  for (const x of [-1.02, 1.02]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.14, 0.2), postMat);
    leg.position.set(x, 0.57, 0);
    leg.castShadow = true;
    g.add(leg);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.62, 0.18), boardMat);
  board.position.set(0, 0.88, 0);
  board.castShadow = true;
  g.add(board);

  // Subtle frosted/steel bevel cap rail matching screenshot barrier style
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.24), capMat);
  cap.position.set(0, 1.22, 0);
  g.add(cap);
  return g;
}

export function createHighBarrier(textures: ProceduralTextures): THREE.Group {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 });
  const signMat = new THREE.MeshStandardMaterial({ map: textures.hazardYellow, roughness: 0.38 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });
  for (const x of [-1.14, 1.14]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.08, 0.2), postMat);
    post.position.set(x, 1.54, 0);
    post.castShadow = true;
    g.add(post);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), beaconMat);
    beacon.position.set(x, 3.16, 0);
    g.add(beacon);
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.26, 0.22), signMat);
  sign.position.set(0, 2.38, 0);
  sign.castShadow = true;
  g.add(sign);

  // Overhead caution warning triangle emblem
  const triMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.32,
  });
  const tri = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.66, 3), triMat);
  tri.position.set(0, 2.38, 0.19);
  tri.rotation.y = Math.PI;
  g.add(tri);
  return g;
}

export function createFullBarrier(textures: ProceduralTextures): THREE.Group {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.78 });
  const stripeMat = new THREE.MeshStandardMaterial({ map: textures.barrierRed, roughness: 0.42 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.32, 0.68), concreteMat);
  body.position.set(0, 1.16, 0);
  body.castShadow = true;
  g.add(body);
  const topStripe = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.46, 0.72), stripeMat);
  topStripe.position.set(0, 1.85, 0);
  g.add(topStripe);
  const midStripe = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.4, 0.72), stripeMat);
  midStripe.position.set(0, 0.9, 0);
  g.add(midStripe);
  return g;
}

let sharedCoinGeo: THREE.CylinderGeometry | null = null;
const coinMatCache = new WeakMap<ProceduralTextures, THREE.Material[]>();
let fallbackCoinMats: THREE.Material[] | null = null;

export function createCoinMesh(textures?: ProceduralTextures): THREE.Mesh {
  if (!sharedCoinGeo) {
    sharedCoinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.13, 24);
    sharedCoinGeo.rotateX(Math.PI / 2);
  }
  let mats: THREE.Material[];
  if (textures) {
    const cached = coinMatCache.get(textures);
    if (cached) {
      mats = cached;
    } else {
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.32,
        metalness: 0.94,
        roughness: 0.16,
      });
      const faceMat = new THREE.MeshStandardMaterial({
        map: textures.coinFace,
        bumpMap: textures.coinBump,
        bumpScale: 0.06,
        emissive: 0xd97706,
        emissiveIntensity: 0.25,
        metalness: 0.86,
        roughness: 0.2,
      });
      mats = [rimMat, faceMat, faceMat];
      coinMatCache.set(textures, mats);
    }
  } else {
    if (!fallbackCoinMats) {
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.32,
        metalness: 0.94,
        roughness: 0.16,
      });
      fallbackCoinMats = [rimMat, rimMat, rimMat];
    }
    mats = fallbackCoinMats;
  }
  const mesh = new THREE.Mesh(sharedCoinGeo, mats);
  mesh.castShadow = true;
  return mesh;
}

export function createPowerUpMesh(type: PowerUpType): THREE.Group {
  const g = new THREE.Group();
  const colorMap: Record<PowerUpType, number> = {
    magnet: 0xef4444,
    jetpack: 0xf97316,
    sneakers: 0x22c55e,
    multiplier: 0xeab308,
    shield: 0x38bdf8,
  };
  const col = colorMap[type];

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.065, 12, 28),
    new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    })
  );
  g.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.55,
    metalness: 0.65,
    roughness: 0.18,
  });

  if (type === 'magnet') {
    const u = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 12, 18, Math.PI), coreMat);
    u.rotation.z = Math.PI;
    u.position.y = 0.05;
    g.add(u);
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.88, roughness: 0.16 });
    for (const ox of [-0.32, 0.32]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), tipMat);
      tip.position.set(ox, 0.13, 0);
      g.add(tip);
    }
  } else if (type === 'jetpack') {
    for (const ox of [-0.15, 0.15]) {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.56, 12), coreMat);
      body.position.x = ox;
      g.add(body);
    }
  } else if (type === 'multiplier') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), coreMat);
    g.add(star);
  } else if (type === 'shield') {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 1), coreMat);
    crystal.scale.set(0.9, 1.15, 0.5);
    g.add(crystal);
  } else {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.54), coreMat);
    g.add(boot);
    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.08, 0.58),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    sole.position.y = -0.17;
    g.add(sole);
  }

  return g;
}

export function createMysteryBoxMesh(textures: ProceduralTextures): THREE.Group {
  const g = new THREE.Group();

  const blueMat = new THREE.MeshStandardMaterial({
    map: textures.questionBlue,
    roughness: 0.24,
    metalness: 0.18,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.12,
  });
  const redMat = new THREE.MeshStandardMaterial({
    map: textures.questionRed,
    roughness: 0.24,
    metalness: 0.18,
    emissive: 0xef4444,
    emissiveIntensity: 0.12,
  });
  const greenMat = new THREE.MeshStandardMaterial({
    map: textures.questionGreen,
    roughness: 0.24,
    metalness: 0.18,
    emissive: 0x22c55e,
    emissiveIntensity: 0.12,
  });

  // Box faces: +x/-x red, +y/-y green, +z/-z blue
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.26, 1.26), [
    redMat,
    redMat,
    greenMat,
    greenMat,
    blueMat,
    blueMat,
  ]);
  cube.castShadow = true;
  g.add(cube);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.84, 1.38, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  g.add(aura);

  return g;
}

/**
 * HD 3D Subway Tunnel / Bridge Arch spanning all 3 lanes:
 * Warm amber timber-ribbed vaulted interior with hanging glowing lanterns,
 * glowing golden front entrance arch, red-and-white striped awning,
 * colorful decorative facade orbs, and timber plank deck.
 */
export function createTunnelBridgeGroup(
  openLane: number,
  length: number,
  textures: ProceduralTextures
): THREE.Group {
  const g = new THREE.Group();
  const LANE_W = 3.0;
  const openX = (openLane - 1) * LANE_W;

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x9b5a42,
    roughness: 0.72,
    metalness: 0.05,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    roughness: 0.68,
    metalness: 0.04,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xff9f1c,
    emissiveIntensity: 2.2,
    roughness: 0.12,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.45,
    metalness: 0.75,
  });
  const stripeAwningMat = new THREE.MeshStandardMaterial({
    map: textures.barrierRed,
    roughness: 0.38,
  });

  // Left and right solid outer tunnel walls covering blocked sides
  const leftEnd = openX - 1.58;
  const rightStart = openX + 1.58;
  const outerMin = -6.2;
  const outerMax = 6.2;
  const wallH = 6.8;

  const leftW = leftEnd - outerMin;
  if (leftW > 0.2) {
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(leftW, wallH, length), wallMat);
    leftWall.position.set(outerMin + leftW / 2, wallH / 2, -length / 2);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    g.add(leftWall);
  }

  const rightW = outerMax - rightStart;
  if (rightW > 0.2) {
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(rightW, wallH, length), wallMat);
    rightWall.position.set(rightStart + rightW / 2, wallH / 2, -length / 2);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    g.add(rightWall);
  }

  // Overhead bridge lintel spanning above the 5m tall open archway (generous RailwayTunnel headroom!)
  const archClearY = 5.0;
  const topH = wallH - archClearY;
  const topSpan = new THREE.Mesh(new THREE.BoxGeometry(3.25, topH, length), wallMat);
  topSpan.position.set(openX, archClearY + topH / 2, -length / 2);
  topSpan.castShadow = true;
  topSpan.receiveShadow = true;
  g.add(topSpan);

  // Warm timber-panel inner tunnel arch ribs & hanging glowing amber lanterns (matching HD screenshot!)
  const ribCount = Math.max(3, Math.floor(length / 3.4));
  for (let i = 0; i < ribCount; i++) {
    const rz = -1.6 - i * ((length - 2.4) / Math.max(1, ribCount - 1));
    // Ceiling timber beam
    const rib = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.28, 0.42), woodMat);
    rib.position.set(openX, archClearY - 0.14, rz);
    g.add(rib);

    // Side vertical timber posts + angled knee braces
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, archClearY - 0.05, 0.4), woodMat);
      post.position.set(openX + side * 1.48, (archClearY - 0.05) / 2, rz);
      g.add(post);

      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.9, 0.36), woodMat);
      brace.position.set(openX + side * 1.24, archClearY - 0.58, rz);
      brace.rotation.z = side * 0.72;
      g.add(brace);

      // Hanging glowing iron lantern every other rib
      if (i % 2 === 0) {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), ironMat);
        bracket.position.set(openX + side * 1.26, 3.05, rz);
        g.add(bracket);
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 8), lanternGlassMat);
        lantern.position.set(openX + side * 1.15, 2.84, rz);
        g.add(lantern);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 8), ironMat);
        cap.position.set(openX + side * 1.15, 3.02, rz);
        g.add(cap);
      }
    }
  }

  // 5 cool cyan-blue RailwayTunnel ceiling lights (Color(0.5, 0.8, 1.0)) spaced every 5m
  const cyanStripMat = new THREE.MeshStandardMaterial({
    color: 0xbfe6ff,
    emissive: 0x80ccff,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const cyanHaloMat = new THREE.MeshBasicMaterial({
    color: 0x80ccff,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const lightCount = 5;
  for (let i = 0; i < lightCount; i++) {
    const lz = -2.5 - i * ((length - 5) / Math.max(1, lightCount - 1));
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.42), ironMat);
    housing.position.set(openX, archClearY - 0.34, lz);
    g.add(housing);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.28), cyanStripMat);
    bulb.position.set(openX, archClearY - 0.42, lz);
    g.add(bulb);

    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), cyanHaloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(openX, archClearY - 0.48, lz);
    g.add(halo);
  }

  // Red-and-white striped awning across top front edge of the bridge
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(outerMax - outerMin + 0.45, 0.6, 0.65),
    stripeAwningMat
  );
  awning.position.set(0, wallH + 0.12, 0.24);
  g.add(awning);

  // Glowing golden arch frame around the front entrance of the open lane!
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 4.45, 16), glowMat);
    jamb.position.set(openX + side * 1.5, 2.22, 0.16);
    g.add(jamb);
  }
  const archTop = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.26, 12, 24, Math.PI),
    glowMat
  );
  archTop.position.set(openX, 4.4, 0.16);
  g.add(archTop);

  // Colorful decorative glowing medallion orbs on the bridge front facade
  const orbColors = [0xec4899, 0x22c55e, 0xa855f7, 0x38bdf8];
  const spots: Array<[number, number]> = [
    [-4.35, 4.9],
    [-3.95, 2.8],
    [4.25, 4.8],
    [3.85, 2.7],
  ];
  spots.forEach(([ox, oy], i) => {
    if (Math.abs(ox - openX) < 2.2) return;
    const orb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.2, 18),
      new THREE.MeshStandardMaterial({
        color: orbColors[i % orbColors.length],
        emissive: orbColors[i % orbColors.length],
        emissiveIntensity: 0.65,
        roughness: 0.28,
      })
    );
    orb.rotation.x = Math.PI / 2;
    orb.position.set(ox, oy, 0.12);
    g.add(orb);
  });

  // Rich timber bridge deck floor strip inside the open tunnel
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, length), woodMat);
  deck.position.set(openX, -0.02, -length / 2);
  deck.receiveShadow = true;
  g.add(deck);

  return g;
}

const SCENERY_TRUNK_MAT = new THREE.MeshStandardMaterial({ color: 0x6b3f22, roughness: 0.92 });
const SCENERY_LEAF_DARK = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
const SCENERY_LEAF_MID = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
const SCENERY_LEAF_LIME = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.68 });
const SCENERY_BLOSSOM_PINK = new THREE.MeshStandardMaterial({
  color: 0xf9a8d4,
  emissive: 0xec4899,
  emissiveIntensity: 0.14,
  roughness: 0.62,
});
const SCENERY_FLOWER_COLORS = [0xf43f5e, 0xfacc15, 0xf472b6, 0x38bdf8, 0xfef08a];

export function createLushTree(variant: number): THREE.Group {
  const g = new THREE.Group();
  const isBlossom = variant % 5 === 2;
  const isPine = variant % 4 === 1;
  const scale = 0.95 + (variant % 3) * 0.16;

  // Tapered oak trunk with root flare
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.34, 2.7, 9),
    SCENERY_TRUNK_MAT
  );
  trunk.position.y = 1.35;
  trunk.castShadow = true;
  g.add(trunk);

  const rootBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 0.45, 9),
    SCENERY_TRUNK_MAT
  );
  rootBase.position.y = 0.22;
  g.add(rootBase);

  if (isPine) {
    // Layered evergreen cypress/pine tiers
    const tiers = [
      { y: 2.5, r: 1.55, h: 1.9, mat: SCENERY_LEAF_DARK },
      { y: 3.7, r: 1.22, h: 1.75, mat: SCENERY_LEAF_MID },
      { y: 4.85, r: 0.85, h: 1.45, mat: SCENERY_LEAF_LIME },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), t.mat);
      cone.position.y = t.y;
      cone.castShadow = true;
      g.add(cone);
    }
  } else {
    // Full leafy canopy with 4 sculpted foliage clusters
    const mainMat = isBlossom ? SCENERY_BLOSSOM_PINK : SCENERY_LEAF_DARK;
    const midMat = isBlossom ? SCENERY_BLOSSOM_PINK : SCENERY_LEAF_MID;
    const topMat = isBlossom ? new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.6 }) : SCENERY_LEAF_LIME;

    const puffs = [
      { x: 0, y: 3.35, z: 0, r: 1.35, mat: mainMat },
      { x: -0.78, y: 2.95, z: 0.35, r: 0.92, mat: midMat },
      { x: 0.8, y: 3.0, z: -0.25, r: 0.95, mat: midMat },
      { x: 0.15, y: 4.2, z: 0.2, r: 0.88, mat: topMat },
    ];
    for (const p of puffs) {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 1), p.mat);
      crown.position.set(p.x, p.y, p.z);
      crown.castShadow = true;
      g.add(crown);
    }
    // Cute colorful blossoms / fruits peeking out of green leaves
    if (!isBlossom && variant % 2 === 0) {
      const accent = new THREE.MeshBasicMaterial({
        color: SCENERY_FLOWER_COLORS[variant % SCENERY_FLOWER_COLORS.length],
      });
      for (let i = 0; i < 4; i++) {
        const ang = i * (Math.PI / 2) + 0.4;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), accent);
        dot.position.set(Math.cos(ang) * 1.15, 3.3 + (i % 2) * 0.4, Math.sin(ang) * 1.05);
        g.add(dot);
      }
    }
  }

  // Soft grass/flower mound at the base
  const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), SCENERY_LEAF_MID);
  bush.scale.set(1.2, 0.65, 1.2);
  bush.position.set(0.45, 0.35, 0.3);
  g.add(bush);

  g.scale.setScalar(scale);
  return g;
}

export function createFlowerShrub(variant: number): THREE.Group {
  const g = new THREE.Group();
  const bushA = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), SCENERY_LEAF_DARK);
  bushA.scale.set(1.3, 0.72, 1.1);
  bushA.position.set(0, 0.45, 0);
  g.add(bushA);

  const bushB = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 0), SCENERY_LEAF_LIME);
  bushB.position.set(0.45, 0.48, 0.18);
  g.add(bushB);

  const fCol = SCENERY_FLOWER_COLORS[variant % SCENERY_FLOWER_COLORS.length];
  const fMat = new THREE.MeshBasicMaterial({ color: fCol });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), fMat);
    f.position.set(-0.35 + i * 0.28, 0.75 + (i % 2) * 0.16, 0.38 - (i % 2) * 0.18);
    g.add(f);
  }
  return g;
}

const HOUSE_WALL_PALETTE = [
  0xffedd5, // warm cream
  0xfecdd3, // soft coral pink
  0xbae6fd, // pastel sky blue
  0xfef08a, // sunny butter yellow
  0xa7f3d0, // fresh mint
  0xddd6fe, // soft lavender
];
const HOUSE_ROOF_PALETTE = [0xc2410c, 0x1d4ed8, 0x9f1239, 0x0f766e, 0x4338ca];
const HOUSE_GLASS_MAT = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  emissive: 0x0284c7,
  emissiveIntensity: 0.28,
  roughness: 0.15,
  metalness: 0.65,
});
const HOUSE_WARM_WINDOW = new THREE.MeshStandardMaterial({
  color: 0xfef3c7,
  emissive: 0xf59e0b,
  emissiveIntensity: 0.55,
  roughness: 0.2,
});
const HOUSE_TRIM_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
const HOUSE_DOOR_MAT = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });

export function createScenicHouse(
  variant: number,
  side: -1 | 1,
  w: number,
  h: number,
  d: number,
  facadeTex: THREE.CanvasTexture
): THREE.Group {
  const g = new THREE.Group();
  const isCozyHouse = variant % 2 === 0;
  const wallHex = HOUSE_WALL_PALETTE[variant % HOUSE_WALL_PALETTE.length];
  const roofHex = HOUSE_ROOF_PALETTE[variant % HOUSE_ROOF_PALETTE.length];
  const trackFaceX = -side * (w / 2); // face pointing inward toward the subway tracks

  const bodyMat = isCozyHouse
    ? new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.72 })
    : new THREE.MeshStandardMaterial({ map: facadeTex, color: wallHex, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
  body.position.y = h / 2 - 0.35;
  body.receiveShadow = true;
  g.add(body);

  // Decorative foundation plinth trim
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.22, 0.85, d + 0.22),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
  );
  plinth.position.y = 0.05;
  g.add(plinth);

  if (isCozyHouse) {
    // Pitched gabled roof facing the tracks
    const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.58 });
    const roofH = 2.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.76, roofH, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h - 0.35 + roofH / 2 - 0.1;
    roof.castShadow = true;
    g.add(roof);

    // Roof eaves overhang trim
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.26, d + 0.45), HOUSE_TRIM_MAT);
    trim.position.y = h - 0.32;
    g.add(trim);
  } else {
    // Modern stepped crown parapet + rooftop water tank / penthouse
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.48, d + 0.35), HOUSE_TRIM_MAT);
    cornice.position.y = h - 0.18;
    g.add(cornice);

    const roofCap = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.62, 1.35, d * 0.62),
      new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.6 })
    );
    roofCap.position.y = h + 0.45;
    g.add(roofCap);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3 })
    );
    spire.position.set(0, h + 1.9, 0);
    g.add(spire);
  }

  // Front entrance door + colorful striped awning facing the tracks
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 1.25), HOUSE_DOOR_MAT);
  door.position.set(trackFaceX - side * 0.04, 1.0, 0);
  g.add(door);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.22, 2.5),
    new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.5 })
  );
  awning.position.set(trackFaceX - side * 0.48, 2.15, 0);
  awning.rotation.z = side * 0.25;
  g.add(awning);

  // Gleaming cyan & warm-lit windows with white frames on the track-facing wall
  const floors = Math.max(2, Math.floor((h - 2.6) / 2.6));
  const cols = d >= 8 ? 3 : 2;
  for (let f = 0; f < floors; f++) {
    const wy = 3.2 + f * 2.5;
    if (wy > h - 1.4) break;
    for (let c = 0; c < cols; c++) {
      const wz = (c - (cols - 1) / 2) * (d / (cols + 0.6));
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 1.04), HOUSE_TRIM_MAT);
      frame.position.set(trackFaceX - side * 0.04, wy, wz);
      g.add(frame);

      const paneMat = (f + c + variant) % 3 === 0 ? HOUSE_WARM_WINDOW : HOUSE_GLASS_MAT;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.8), paneMat);
      pane.position.set(trackFaceX - side * 0.06, wy, wz);
      g.add(pane);
    }

    // Add a charming balcony ledge on floor 1
    if (f === 0 && isCozyHouse) {
      const balc = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, d * 0.72), HOUSE_TRIM_MAT);
      balc.position.set(trackFaceX - side * 0.34, wy - 0.72, 0);
      g.add(balc);
    }
  }

  return g;
}

const stationSignCache = new Map<string, THREE.CanvasTexture>();

function getStationSignTexture(name: string, accentHex: string): THREE.CanvasTexture {
  const key = `${name}|${accentHex}`;
  const cached = stationSignCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep navy illuminated railway sign background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bold accent frame
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 18;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    // Subtle inner golden hairline
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

    // Subtle decorative rail emblem dots
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(76, canvas.height / 2, 18, 0, Math.PI * 2);
    ctx.arc(canvas.width - 76, canvas.height / 2, 18, 0, Math.PI * 2);
    ctx.fill();

    // Crisp uppercase station name
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.toUpperCase(), canvas.width / 2, canvas.height / 2 + 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  stationSignCache.set(key, tex);
  return tex;
}

const STATION_STEEL_MAT = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.68 });
const STATION_DARK_MAT = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.55 });
const STATION_GLASS_MAT = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  transparent: true,
  opacity: 0.34,
  roughness: 0.12,
  metalness: 0.45,
  side: THREE.DoubleSide,
});
const STATION_LAMP_MAT = new THREE.MeshStandardMaterial({
  color: 0xfef9c3,
  emissive: 0xfde047,
  emissiveIntensity: 1.2,
  roughness: 0.18,
});
const STATION_STRIPE_MAT = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  emissive: 0xd97706,
  emissiveIntensity: 0.28,
  roughness: 0.38,
});
const STATION_WOOD_MAT = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
const STATION_FLOOR_MAT = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.76 });
const STATION_CLOCK_FACE = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xfef3c7,
  emissiveIntensity: 0.45,
  roughness: 0.22,
});

/**
 * Builds a grand, open-air Subway Surfers–style railway station spanning all 3 tracks
 * and both platforms. Local front entrance sits at z = 0 and extends to z = -length.
 * Canopy peak stays well above jump height (~11.4m) so cameras and roof jumps stay clear.
 */
export function createRailwayStation(
  stationName: string,
  accentHexNum: number,
  length = 38
): THREE.Group {
  const g = new THREE.Group();
  const accentHex = '#' + accentHexNum.toString(16).padStart(6, '0');
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHexNum,
    roughness: 0.38,
    metalness: 0.25,
  });

  const signTex = getStationSignTexture(stationName, accentHex);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0x334155,
    emissiveMap: signTex,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  // 1. Station platform overlays (bright clean tiles + yellow safety edge on both sides)
  const platTileGeo = new THREE.BoxGeometry(5.6, 0.08, length);
  const stripeGeo = new THREE.BoxGeometry(0.32, 0.1, length);
  for (const side of [-1, 1]) {
    const tile = new THREE.Mesh(platTileGeo, STATION_FLOOR_MAT);
    tile.position.set(side * 8.45, 0.79, -length * 0.5);
    tile.receiveShadow = true;
    g.add(tile);

    const stripe = new THREE.Mesh(stripeGeo, STATION_STRIPE_MAT);
    stripe.position.set(side * 5.75, 0.81, -length * 0.5);
    g.add(stripe);
  }

  // 2. Arched steel-and-glass canopy ribs spanning x = -11.4..+11.4 (peakY ~11.4m)
  const bayCount = 5;
  const bayStep = length / bayCount;
  const archSpan = 10.6; // half-width from center to outer canopy base
  const pillarGeo = new THREE.BoxGeometry(0.46, 6.8, 0.46);
  const bandGeo = new THREE.BoxGeometry(0.54, 1.0, 0.54);

  for (let i = 0; i <= bayCount; i++) {
    const rz = -i * bayStep;

    // Platform columns with station-colored bands
    for (const side of [-1, 1]) {
      const innerPillar = new THREE.Mesh(pillarGeo, STATION_STEEL_MAT);
      innerPillar.position.set(side * 6.45, 4.15, rz);
      innerPillar.castShadow = true;
      g.add(innerPillar);

      const band = new THREE.Mesh(bandGeo, accentMat);
      band.position.set(side * 6.45, 3.0, rz);
      g.add(band);

      const outerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.6, 0.42), STATION_DARK_MAT);
      outerPillar.position.set(side * 10.6, 4.05, rz);
      g.add(outerPillar);

      // Slanted roof strut connecting outer & inner column up to canopy arch
      const strut = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.3, 0.34), STATION_STEEL_MAT);
      strut.position.set(side * 8.5, 7.6, rz);
      strut.rotation.z = side * -0.14;
      g.add(strut);
    }

    // High curved steel truss arch spanning cleanly across all 3 tracks
    const archGeo = new THREE.TorusGeometry(6.9, 0.24, 8, 22, Math.PI);
    const arch = new THREE.Mesh(archGeo, i === 0 || i === bayCount ? accentMat : STATION_STEEL_MAT);
    arch.position.set(0, 7.45, rz);
    arch.scale.set(1.0, 0.58, 1.0);
    g.add(arch);

    // Subtle steel tie beam across arch base (well above trains & super jumps at y = 7.45)
    if (i === 0 || i === bayCount || i === 2) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.22, 0.26), STATION_DARK_MAT);
      beam.position.set(0, 7.55, rz);
      g.add(beam);
    }
  }

  // Longitudinal ridge beam, eaves fascia trim & translucent sky-glass vaulted roof panels
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, length + 0.8), accentMat);
  ridgeBeam.position.set(0, 11.45, -length * 0.5);
  g.add(ridgeBeam);

  for (const side of [-1, 1]) {
    const eave = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, length + 0.8), accentMat);
    eave.position.set(side * archSpan, 7.38, -length * 0.5);
    g.add(eave);

    const lowerRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, length), STATION_STEEL_MAT);
    lowerRoof.position.set(side * 8.55, 7.75, -length * 0.5);
    lowerRoof.rotation.z = side * -0.14;
    g.add(lowerRoof);

    // Warm ceiling tube lights lining each platform canopy
    for (let i = 0; i < bayCount; i++) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 3.8), STATION_LAMP_MAT);
      lamp.position.set(side * 7.8, 7.3, -i * bayStep - bayStep * 0.5);
      g.add(lamp);
    }
  }

  // Translucent curved blue sky-glass skylight vault over the 3 railway tracks
  const glassVaultGeo = new THREE.CylinderGeometry(6.85, 6.85, length, 20, 1, true, 0, Math.PI);
  glassVaultGeo.rotateZ(Math.PI / 2);
  glassVaultGeo.rotateY(Math.PI / 2);
  const glassVault = new THREE.Mesh(glassVaultGeo, STATION_GLASS_MAT);
  glassVault.position.set(0, 7.45, -length * 0.5);
  glassVault.scale.set(1.0, 0.57, 1.0);
  g.add(glassVault);

  // 3. Giant illuminated front & rear overhead Station Signboards
  const signGeo = new THREE.BoxGeometry(9.6, 1.68, 0.36);
  const signMats = [
    STATION_DARK_MAT,
    STATION_DARK_MAT,
    STATION_DARK_MAT,
    STATION_DARK_MAT,
    signFaceMat,
    signFaceMat,
  ];
  for (const sz of [0.22, -length - 0.22]) {
    const signBoard = new THREE.Mesh(signGeo, signMats);
    signBoard.position.set(0, 8.85, sz);
    g.add(signBoard);

    // Glowing corner beacons
    for (const bx of [-4.6, 4.6]) {
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), STATION_LAMP_MAT);
      beacon.position.set(bx, 9.75, sz);
      g.add(beacon);
    }
  }

  // 4. Platform props: waiting benches, colorful ticket/snack kiosks & hanging analog clocks
  for (const side of [-1, 1]) {
    // Waiting benches between columns
    for (const bz of [-bayStep * 0.5, -bayStep * 2.5, -bayStep * 4.5]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 2.8), STATION_WOOD_MAT);
      seat.position.set(side * 8.1, 1.32, bz);
      g.add(seat);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 2.8), STATION_WOOD_MAT);
      backrest.position.set(side * 8.42, 1.62, bz);
      g.add(backrest);

      for (const lx of [-1.05, 1.05]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.52, 0.14), STATION_DARK_MAT);
        leg.position.set(side * 8.1, 1.06, bz + lx);
        g.add(leg);
      }
    }

    // Colorful station kiosk / snack stall on each side
    const kiosk = new THREE.Group();
    const kBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.6, 5.2), accentMat);
    kBody.position.set(0, 1.3, 0);
    kiosk.add(kBody);

    const kWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.15, 3.8),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    kWindow.position.set(-side * 1.04, 1.65, 0);
    kiosk.add(kWindow);

    const kAwning = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 5.6), STATION_STRIPE_MAT);
    kAwning.position.set(-side * 1.32, 2.42, 0);
    kAwning.rotation.z = side * 0.22;
    kiosk.add(kAwning);

    kiosk.position.set(side * 9.5, 0.82, -bayStep * 1.5);
    g.add(kiosk);

    // Vintage double-sided hanging station clock near center arch
    const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 20), STATION_DARK_MAT);
    clockRim.rotation.x = Math.PI / 2;
    clockRim.position.set(side * 5.25, 6.2, -length * 0.5);
    g.add(clockRim);

    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.21, 20), STATION_CLOCK_FACE);
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(side * 5.25, 6.2, -length * 0.5);
    g.add(clockFace);

    const clockRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), STATION_DARK_MAT);
    clockRod.position.set(side * 5.25, 7.05, -length * 0.5);
    g.add(clockRod);
  }

  return g;
}
