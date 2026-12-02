const formatTime = (seconds) => {
  const total = Math.max(0, seconds);
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const SPEEDS = [0.25, 0.5, 1, 1.5, 2];

const PlaybackBar = ({ playback }) => {
  const {
    clip,
    duration,
    time,
    paused,
    speed,
    loop,
    hasClip,
    toggle,
    setSpeed,
    setLoop,
    seek,
    stop,
  } = playback;

  return (
    <div className="transport">
      <div className="transport__row">
        <button
          className="transport__btn"
          type="button"
          aria-label={paused ? "Play" : "Pause"}
          disabled={!hasClip}
          onClick={toggle}
        >
          <span className="icon" aria-hidden="true">
            {paused ? "play_arrow" : "pause"}
          </span>
        </button>

        <button
          className="transport__btn"
          type="button"
          aria-label="Stop"
          disabled={!hasClip}
          onClick={stop}
        >
          <span className="icon" aria-hidden="true">
            stop
          </span>
        </button>

        <input
          className="transport__scrub"
          type="range"
          min={0}
          max={duration || 0}
          step={0.01}
          value={time}
          disabled={!hasClip}
          aria-label="Animation position"
          onChange={(event) => seek(Number(event.target.value))}
        />

        <span className="transport__time">
          {formatTime(time)} / {formatTime(duration)}
        </span>
      </div>

      <div className="transport__row transport__row--meta">
        <span className="transport__name" title={clip?.name}>
          {clip ? clip.name : "No animation selected"}
        </span>

        <label className="transport__field">
          <span>Speed</span>
          <select
            value={speed}
            disabled={!hasClip}
            onChange={(event) => setSpeed(Number(event.target.value))}
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}x
              </option>
            ))}
          </select>
        </label>

        <label className="transport__field transport__field--check">
          <input
            type="checkbox"
            checked={loop}
            disabled={!hasClip}
            onChange={(event) => setLoop(event.target.checked)}
          />
          <span>Loop</span>
        </label>
      </div>
    </div>
  );
};

export default PlaybackBar;
