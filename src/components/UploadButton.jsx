const UploadButton = ({ onUpload, multiple, accept }) => {
  const fileName = (event) => {
    const files = event.target.files;
    if (!files?.length) return "";
    return files.length === 1
      ? files[0].name
      : `${files.length} files selected`;
  };

  const showName = (event) => {
    const label = event.currentTarget
      .closest(".upload")
      ?.querySelector(".upload__file");
    if (label) label.textContent = fileName(event);
  };

  return (
    <label className="upload">
      <span className="upload__button">Upload File</span>
      <input
        className="upload__input"
        type="file"
        onChange={(event) => {
          showName(event);
          onUpload(event);
        }}
        multiple={multiple}
        accept={accept}
      />
      <span className="upload__file" aria-live="polite"></span>
    </label>
  );
};

export default UploadButton;
