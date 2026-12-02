import UploadButton from "./UploadButton";

const UploadSection = ({ onMainModelUpload, onAnimationUpload }) => {
  return (
    <>
      <section className="block">
        <div className="block__head">
          <h2 className="block__title">Upload File with Character</h2>
          <p className="block__hint">.fbx / .gltf / .glb</p>
        </div>
        <div className="block__body">
          <UploadButton
            onUpload={onMainModelUpload}
            accept=".fbx,.gltf,.glb"
          />
        </div>
      </section>

      <section className="block">
        <div className="block__head">
          <h2 className="block__title">Upload Animations (.fbx)</h2>
        </div>
        <div className="block__body">
          <UploadButton
            onUpload={onAnimationUpload}
            multiple={true}
            accept=".fbx"
          />
        </div>
      </section>
    </>
  );
};

export default UploadSection;
