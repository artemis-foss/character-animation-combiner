import { useState, useContext } from "react";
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

// Served straight from public/ with a stable, unhashed URL so browsers keep
// the 30 MB model cached across deploys instead of re-downloading it.
const defaultModelUrl = `${import.meta.env.BASE_URL}default.glb`;

const Home = () => {
  const [model, setModel] = useState(defaultModelUrl);
  const [fileExt, setFileExt] = useState("gltf");
  const {
    state: { loading },
    addAnimations,
  } = useContext(ModalContext);

  const onMainModelUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileExt(file.name.split(".").pop());
    setModel(URL.createObjectURL(file));
  };

  const onAnimationUpload = (event) => {
    Array.from(event.target.files ?? []).forEach((file) => {
      const fileUrl = URL.createObjectURL(file);
      const extension = file.name.split(".").pop();

      loadModel(fileUrl, extension, (object) => {
        if (!object.animations.length) return;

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
      });
    });
  };

  return (
    <Layout>
      <div className="row" style={{ height: "91vh" }}>
        <div className="col m3">
          <UploadSection
            onMainModelUpload={onMainModelUpload}
            onAnimationUpload={onAnimationUpload}
          />
          <Export />
          <ChangeTexture />
          <Info />
        </div>
        <div className="col m6">
          <ModelViewer model={model} fileExt={fileExt} />
        </div>
        <div className="col m3">
          <AnimationList />
        </div>
      </div>
      <Preloader loading={loading} />
    </Layout>
  );
};

export default Home;
