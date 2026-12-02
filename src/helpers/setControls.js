import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export default (camera, domElement) => {
  const controls = new OrbitControls(camera, domElement);
  controls.update();
  return controls;
};
