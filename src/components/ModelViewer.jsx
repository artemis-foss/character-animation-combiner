import { useRef, useEffect, useContext } from "react";
import * as THREE from "three";
import { ViewHelper } from "three/addons/helpers/ViewHelper.js";
import setCamera from "../helpers/setCamera";
import setControls from "../helpers/setControls";
import { applyEnvironment, addLights } from "../helpers/setupScene";
import resizeWindow from "../helpers/resizeWindow";
import loadModel from "../helpers/loadModel";
import { Context as ModalContext } from "../context/ModelContext";

const GIZMO_INSET = 16;

const ViewHints = () => (
  <div className="viewhints" aria-hidden="true">
    <div className="viewhints__row">
      <span className="icon">ads_click</span>
      <span>Rotate</span>
    </div>
    <div className="viewhints__row">
      <span className="icon">pan_tool</span>
      <span>Pan</span>
    </div>
    <div className="viewhints__row">
      <span className="icon">zoom_in</span>
      <span>Zoom</span>
    </div>
  </div>
);

const ModelViewer = ({ model, fileExt }) => {
  const viewer = useRef(null);

  const {
    state: { playingUuid },
    addMainModel,
    addAnimationFromMainModel,
    addMixer,
    setLoading,
    setProgress,
    setError,
  } = useContext(ModalContext);

  const playingRef = useRef(playingUuid);
  useEffect(() => {
    playingRef.current = playingUuid;
  }, [playingUuid]);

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
    let needsRender = true;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      // required for on-demand rendering: without it the browser discards the
      // drawing buffer after compositing and the canvas goes black
      preserveDrawingBuffer: true,
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // the view helper renders a second pass into the same canvas, so the
    // clear has to be explicit or its pass wipes the scene
    renderer.autoClear = false;
    resizeWindow(camera, current, renderer);
    current.appendChild(renderer.domElement);

    const envMap = applyEnvironment(renderer, scene);
    addLights(scene);

    // studio backdrop: a vertical gradient behind the fog so the model keeps
    // clean separation instead of sitting on a flat grey wall
    const backdrop = new THREE.Mesh(
      new THREE.SphereGeometry(1200, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color(0x3d4450) },
          bottom: { value: new THREE.Color(0x16181c) },
        },
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 top;
          uniform vec3 bottom;
          varying vec3 vPos;
          void main() {
            float h = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(bottom, top, h), 1.0);
          }
        `,
      })
    );
    scene.add(backdrop);

    // ground: catches the contact shadow and fades out at the edges
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(600, 64),
      new THREE.ShadowMaterial({ opacity: 0.34 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = -80;
    scene.add(ground);

    const grid = new THREE.GridHelper(1200, 24, 0x3a3f47, 0x22262b);
    grid.material.opacity = 0.75;
    grid.material.transparent = true;
    grid.position.y = -79.8;
    scene.add(grid);

    const controls = setControls(camera, renderer.domElement);

    const viewHelper = new ViewHelper(camera, renderer.domElement);
    viewHelper.location = { top: null, right: GIZMO_INSET, bottom: GIZMO_INSET, left: null };
    const invalidate = () => {
      needsRender = true;
    };
    controls.addEventListener("change", invalidate);

    setLoading(true);
    loadModel(model, fileExt, {
      onProgress: (percent) => {
        if (!disposed) setProgress(percent);
      },
      onLoad: (object) => {
        if (disposed) return;

        setLoading(false);
        object.animations.forEach((anim) => {
          if (anim.name === "Take 001") {
            anim.name = "T-Pose (No Animation)";
          }
        });

        const mainModel = fileExt === "fbx" ? object : object.scene;
        scene.add(mainModel);

        addMainModel(mainModel);
        if (object.animations.length) {
          addAnimationFromMainModel(object.animations);
        }

        mixer = new THREE.AnimationMixer(mainModel);
        addMixer(mixer);
        invalidate();
      },
      onError: (error) => {
        if (disposed) return;
        setError(
          `Could not load the model. Check that it is a valid ${fileExt} file.`
        );
        console.error(error);
      },
    });

    renderer.render(scene, camera);

    const onResize = () => {
      resizeWindow(camera, current, renderer);
      viewHelper.center.set(0, 0, 0);
      invalidate();
    };
    window.addEventListener("resize", onResize);

    const observer = new ResizeObserver(onResize);
    observer.observe(current);

    // clicking the gizmo snaps the camera to that axis. the helper draws into
    // the main canvas, so its pointer target is the canvas itself.
    const canvas = renderer.domElement;
    const onGizmoClick = (event) => {
      if (viewHelper.handleClick(event)) invalidate();
    };
    canvas.addEventListener("pointerup", onGizmoClick);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (mixer && playingRef.current !== null) {
        mixer.update(delta);
        needsRender = true;
      }
      controls.update();

      if (viewHelper.animating) {
        viewHelper.update(delta);
        invalidate();
      }

      if (needsRender) {
        renderer.clear();
        renderer.render(scene, camera);
        viewHelper.render(renderer);
        needsRender = false;
      }
    };
    animate();

    return () => {
      disposed = true;
      setLoading(false);
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      canvas.removeEventListener("pointerup", onGizmoClick);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      viewHelper.dispose();

      scene.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        const materials = Array.isArray(node.material)
          ? node.material
          : node.material
            ? [node.material]
            : [];
        for (const material of materials) {
          for (const value of Object.values(material)) {
            if (value && value.isTexture) value.dispose();
          }
          material.dispose();
        }
      });
      scene.clear();
      envMap?.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  return (
    <div className="viewer">
      <div className="viewer__canvas" ref={viewer}></div>
      <ViewHints />
    </div>
  );
};

export default ModelViewer;
