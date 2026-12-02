import { useContext, useEffect, useState } from "react";
import UploadButton from "./UploadButton";
import { Context as ModalContext } from "../context/ModelContext";
import loadTexture from "../helpers/loadTexture";

const getOriginalTexture = (model) => {
  let original = null;
  model?.traverse((child) => {
    if (original === null && child.isMesh && child.material?.map) {
      original = child.material.map;
    }
  });
  return original;
};

const ChangeTexture = () => {
  const {
    state: { mainModel },
  } = useContext(ModalContext);

  // `undefined` = no texture chosen yet, `null` = explicitly no texture,
  // anything else = the texture to apply.
  const [texture, setTexture] = useState(undefined);

  // Track which model the texture state belongs to, so a newly loaded model
  // resets it. Adjusting state during render (rather than in an effect) is
  // the pattern React recommends for derived state.
  const [loadedModel, setLoadedModel] = useState(mainModel);
  if (mainModel !== loadedModel) {
    setLoadedModel(mainModel);
    setTexture(getOriginalTexture(mainModel));
  }

  const defaultTexture = getOriginalTexture(mainModel);

  // Apply the current texture to every mesh that has a material.
  useEffect(() => {
    if (!mainModel || texture === undefined) return;
    mainModel.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.map = texture;
        child.material.needsUpdate = true;
      }
    });
  }, [texture, mainModel]);

  const onTextureUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) loadTexture(URL.createObjectURL(file), setTexture);
  };

  return (
    <section className="block">
      <div className="block__head">
        <h2 className="block__title">Change Texture</h2>
        <p className="block__hint">.png / .jpg</p>
      </div>
      <div className="block__body">
        <UploadButton onUpload={onTextureUpload} accept=".png,.jpg" />
        {texture && (
          <button
            className="btn btn--danger btn--block"
            onClick={() => setTexture(null)}
          >
            Delete current texture
          </button>
        )}
        {defaultTexture && texture !== defaultTexture && (
          <button
            className="btn btn--block"
            onClick={() => setTexture(defaultTexture)}
          >
            Default Texture
          </button>
        )}
      </div>
    </section>
  );
};

export default ChangeTexture;
