import { useContext } from "react";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { Context as ModalContext } from "../context/ModelContext";

const EXPORT_ERROR =
  "Error: Try deleting the texture, if that does not help, Open an issue on the Github Repo";

const Export = () => {
  const {
    state: { mainModel, animations },
    toggleLoading,
  } = useContext(ModalContext);

  const save = (blob, filename) => {
    const link = document.createElement("a");
    link.style.display = "none";
    document.body.appendChild(link);
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
    toggleLoading();
  };

  const saveString = (text, filename) => {
    save(new Blob([text], { type: "text/plain" }), filename);
  };

  const saveArrayBuffer = (buffer, filename) => {
    save(new Blob([buffer], { type: "application/octet-stream" }), filename);
  };

  const runExport = (binary) => {
    toggleLoading();
    const exporter = new GLTFExporter();
    const filename = `cac-${Date.now()}.${binary ? "glb" : "gltf"}`;

    exporter.parse(
      mainModel,
      (result) => {
        if (binary) {
          saveArrayBuffer(result, filename);
        } else {
          saveString(JSON.stringify(result, null, 2), filename);
        }
      },
      (error) => {
        console.error(error);
        toggleLoading();
        alert(EXPORT_ERROR);
      },
      { trs: true, binary, animations }
    );
  };

  return (
    <div style={{ height: 100 }}>
      <h4 className="white-text">Export</h4>

      <div className="row">
        <button
          style={{ margin: "0 auto" }}
          className="waves-effect waves-light btn-large indigo accent-4 col m12 l6"
          onClick={() => runExport(false)}
        >
          Export GLTF
        </button>

        <button
          style={{ margin: "0 auto" }}
          className="waves-effect waves-light btn-large indigo accent-4 col m12 l6"
          onClick={() => runExport(true)}
        >
          Export GLB
        </button>
      </div>
    </div>
  );
};

export default Export;
