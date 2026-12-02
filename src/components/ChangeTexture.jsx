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
    <ul className="collection with-header" style={{ marginTop: "25px" }}>
      <li className="collection-header grey darken-4 white-text">
        <h5>Change Texture</h5>
        <p>(.png / .jpg)</p>
        <UploadButton onUpload={onTextureUpload} accept=".png,.jpg" />
        {texture && (
          <button className="btn red" onClick={() => setTexture(null)}>
            Delete current texture
          </button>
        )}
        {defaultTexture && texture !== defaultTexture && (
          <button className="btn" onClick={() => setTexture(defaultTexture)}>
            Default Texture
          </button>
        )}
      </li>
    </ul>
  );
};

export default ChangeTexture;
