import { useContext } from "react";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { Context as ModalContext } from "../context/ModelContext";

const EXPORT_ERROR =
  "Error: Try deleting the texture, if that does not help, Open an issue on the Github Repo";

const Export = () => {
  const {
    state: { mainModel, animations },
    setLoading,
    setError,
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
    setLoading(false);
  };

  const saveString = (text, filename) => {
    save(new Blob([text], { type: "text/plain" }), filename);
  };

  const saveArrayBuffer = (buffer, filename) => {
    save(new Blob([buffer], { type: "application/octet-stream" }), filename);
  };

  const runExport = (binary) => {
    setLoading(true);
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
        setLoading(false);
        setError(EXPORT_ERROR);
      },
      { trs: true, binary, animations }
    );
  };

  return (
    <section className="block">
      <div className="block__head">
        <h2 className="block__title">Export</h2>
      </div>
      <div className="block__body block__body--row">
        <button className="btn btn--primary" onClick={() => runExport(false)}>
          Export GLTF
        </button>
        <button className="btn btn--primary" onClick={() => runExport(true)}>
          Export GLB
        </button>
      </div>
    </section>
  );
};

export default Export;
