import { useState, useContext, useRef, useEffect } from "react";
import Layout from "../components/Layout";
import UploadSection from "../components/UploadSection";
import ModelViewer from "../components/ModelViewer";
import AnimationList from "../components/AnimationList";
import ChangeTexture from "../components/ChangeTexture";
import loadModel from "../helpers/loadModel";
import { Context as ModalContext } from "../context/ModelContext";
import Export from "../components/Export";
import Preloader from "../components/Preloader";
import Info from "../components/Info";

const defaultModelUrl = `${import.meta.env.BASE_URL}default.glb`;

const Home = () => {
  const [model, setModel] = useState(defaultModelUrl);
  const [fileExt, setFileExt] = useState("gltf");
  const {
    state: { loading, progress, error },
    addAnimations,
    setError,
    setLoading,
  } = useContext(ModalContext);

  // the previous blob url stays reachable until revoked, so a new upload
  // would leak the whole file
  const modelUrl = useRef(null);
  useEffect(
    () => () => {
      if (modelUrl.current) URL.revokeObjectURL(modelUrl.current);
    },
    []
  );

  const onMainModelUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (modelUrl.current) URL.revokeObjectURL(modelUrl.current);
    modelUrl.current = URL.createObjectURL(file);

    setFileExt(file.name.split(".").pop().toLowerCase());
    setModel(modelUrl.current);
  };

  const onAnimationUpload = (event) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    setLoading(true);
    let pending = files.length;
    const done = () => {
      pending -= 1;
      if (pending === 0) setLoading(false);
    };

    files.forEach((file) => {
      const fileUrl = URL.createObjectURL(file);
      const extension = file.name.split(".").pop().toLowerCase();

      loadModel(fileUrl, extension, {
        onLoad: (object) => {
          URL.revokeObjectURL(fileUrl);
          if (!object.animations.length) {
            done();
            return;
          }

          let fileName = file.name.split(".")[0].replace(/\s/g, "");
          fileName = fileName.charAt(0).toUpperCase() + fileName.slice(1);

          if (object.animations.length > 1) {
            object.animations.forEach((anim, index) => {
              anim.name = fileName + index;
            });
          } else if (object.animations[0].name === "Take 001") {
            object.animations[0].name = "T-Pose (No Animation)";
          } else {
            object.animations[0].name = fileName;
          }

          addAnimations(object.animations);
          done();
        },
        onError: (error) => {
          URL.revokeObjectURL(fileUrl);
          setError(`Could not read ${file.name}. Is it a valid FBX file?`);
          console.error(error);
          done();
        },
      });
    });
  };

  return (
    <Layout>
      <main className="workspace">
        <div className="panel panel--tools">
          <UploadSection
            onMainModelUpload={onMainModelUpload}
            onAnimationUpload={onAnimationUpload}
          />
          <Export />
          <ChangeTexture />
          <Info />
        </div>
        <div className="panel panel--viewer">
          <ModelViewer model={model} fileExt={fileExt} />
        </div>
        <div className="panel panel--animations">
          <AnimationList />
        </div>
      </main>
      {error && (
        <div className="toast" role="alert">
          <span>{error}</span>
          <button
            className="toast__close"
            type="button"
            aria-label="Dismiss"
            onClick={() => setError(null)}
          >
            <span className="icon" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}
      <Preloader loading={loading} progress={progress} />
    </Layout>
  );
};

export default Home;
