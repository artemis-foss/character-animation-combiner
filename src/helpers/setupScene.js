import {
  DirectionalLight,
  HemisphereLight,
  PMREMGenerator,
  AmbientLight,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Image-based lighting gives the PBR material real reflections. The room
// environment is generated once and reused; it costs one offscreen render.
export const applyEnvironment = (renderer, scene) => {
  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;

  scene.environment = envMap;
  scene.environmentIntensity = 0.55;

  room.dispose?.();
  pmrem.dispose();

  return envMap;
};

export const addLights = (scene) => {
  const lights = [];

  const ambient = new AmbientLight(0xffffff, 0.25);
  scene.add(ambient);
  lights.push(ambient);

  const hemi = new HemisphereLight(0xdfe8ff, 0x2a2a2a, 0.55);
  hemi.position.set(0, 200, 0);
  scene.add(hemi);
  lights.push(hemi);

  // key light: the only shadow caster, kept tight so the shadow map stays sharp
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(120, 220, 160);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 10;
  key.shadow.camera.far = 900;
  key.shadow.camera.top = 220;
  key.shadow.camera.bottom = -140;
  key.shadow.camera.left = -180;
  key.shadow.camera.right = 180;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.6;
  scene.add(key);
  lights.push(key);

  // cool rim from behind to separate the silhouette from the background
  const rim = new DirectionalLight(0x9db4ff, 0.9);
  rim.position.set(-160, 120, -180);
  scene.add(rim);
  lights.push(rim);

  // soft fill opposite the key so the dark side does not go flat black
  const fill = new DirectionalLight(0xffe9d0, 0.35);
  fill.position.set(-120, 60, 140);
  scene.add(fill);
  lights.push(fill);

  return lights;
};
