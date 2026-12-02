import { useRef, useEffect, useContext } from "react";
import * as THREE from "three";
import setCamera from "../helpers/setCamera";
import setControls from "../helpers/setControls";
import setLights from "../helpers/setLights";
import resizeWindow from "../helpers/resizeWindow";
import loadModel from "../helpers/loadModel";
import { Context as ModalContext } from "../context/ModelContext";

const ModelViewer = ({ model, fileExt }) => {
  const viewer = useRef(null);
  const {
    addMainModel,
    addAnimationFromMainModel,
    addMixer,
    toggleLoading,
  } = useContext(ModalContext);

  useEffect(() => {
    if (!model) return;

    const { current } = viewer;
    if (!current) return;

    const clock = new THREE.Clock();
    const scene = new THREE.Scene();
    const camera = setCamera(current);
    let mixer = null;
    let disposed = false;
    let frameId = 0;

    //=================================================>
    // Init renderer
    //=================================================>
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    resizeWindow(camera, current, renderer);
    current.appendChild(renderer.domElement);

    // ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshPhongMaterial({ color: 0x999999, depthWrite: false })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = -80;
    scene.add(ground);

    const grid = new THREE.GridHelper(2000, 20, 0x000000, 0x000000);
    grid.material.opacity = 0.2;
    grid.material.transparent = true;
    grid.position.y = -80;
    scene.add(grid);

    scene.fog = new THREE.Fog(0xa0a0a0, 200, 1000);
    scene.background = new THREE.Color(0xa0a0a0);

    const controls = setControls(camera, renderer.domElement);
    setLights(scene);

    toggleLoading();
    loadModel(model, fileExt, (object) => {
      if (disposed) return;

      toggleLoading();
      object.animations.forEach((anim) => {
        if (anim.name === "Take 001") {
          anim.name = "T-Pose (No Animation)";
        }
      });

      const mainModel = fileExt === "fbx" ? object : object.scene;
      scene.add(mainModel);

      // Add main model in reducer
      addMainModel(mainModel);
      // add animation if there any
      if (object.animations.length) {
        addAnimationFromMainModel(object.animations);
      }

      mixer = new THREE.AnimationMixer(mainModel);
      addMixer(mixer);
    });

    renderer.render(scene, camera);

    //=================================================>
    // Resize listener
    //=================================================>
    const onResize = () => resizeWindow(camera, current, renderer);
    window.addEventListener("resize", onResize);

    //=================================================>
    // Animate on frame update
    //=================================================>
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (mixer) mixer.update(clock.getDelta());
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  return <div style={{ height: "90vh" }} ref={viewer}></div>;
};

export default ModelViewer;
