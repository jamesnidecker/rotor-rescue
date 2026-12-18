import { PAL } from '../kit/palette.js';

// Mini helicopter icon for the lives counter (7x5, so 5 fit with clear gaps).
export function lifeIcon(scene, x, y) {
  const c = scene.add.container(x, y);
  c.add([
    scene.add.rectangle(1, 0, 6, 1, PAL.red).setOrigin(0),
    scene.add.rectangle(2, 1, 5, 3, PAL.red).setOrigin(0),
    scene.add.rectangle(0, 2, 2, 1, PAL.red).setOrigin(0),
    scene.add.rectangle(5, 2, 2, 1, PAL.white).setOrigin(0),
    scene.add.rectangle(3, 4, 4, 1, PAL.red).setOrigin(0),
  ]);
  return c;
}

// Little person for the "rescued" counter.
export function personIcon(scene, x, y) {
  return scene.add.rectangle(x, y, 4, 7, PAL.yellow).setOrigin(0);
}
