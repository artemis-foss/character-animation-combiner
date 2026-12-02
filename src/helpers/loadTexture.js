import { TextureLoader, SRGBColorSpace } from "three";

export default (file, onLoad) => {
  const textureLoader = new TextureLoader();
  textureLoader.setCrossOrigin("anonymous");
  textureLoader.load(file, (loadedTexture) => {
    loadedTexture.colorSpace = SRGBColorSpace;
    onLoad(loadedTexture);
  });
};
