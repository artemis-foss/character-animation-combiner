import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Box3, Vector3 } from "three";

export default (path, type, callback) => {
  const loader = type === "fbx" ? new FBXLoader() : new GLTFLoader();

  loader.load(path, (object) => {
    if (type === "fbx") {
      object.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // center the model
      const box = new Box3().setFromObject(object);
      const center = new Vector3();
      box.getCenter(center);
      object.position.sub(center);
    }

    callback(object);
  });
};
