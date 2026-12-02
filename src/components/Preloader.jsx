const Preloader = ({ loading, progress }) =>
  loading && (
    <div className="preloader" role="status" aria-live="polite">
      <div className="preloader__box">
        <div className="preloader__bar">
          <div
            className="preloader__fill"
            style={progress === null ? undefined : { width: `${progress}%` }}
          />
        </div>
        <p className="preloader__label">
          {progress === null ? "Loading model" : `Loading model ${progress}%`}
        </p>
      </div>
    </div>
  );

export default Preloader;
