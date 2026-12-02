import { useContext, useState } from "react";
import { Context as ModalContext } from "../context/ModelContext";
import usePlayback from "../hooks/usePlayback";
import PlaybackBar from "./PlaybackBar";

const AnimationList = () => {
  const {
    state: { animations, playingUuid },
    changeName,
    deleteAnimation,
    setPlaying,
  } = useContext(ModalContext);

  const playback = usePlayback();
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");

  const playAnimation = (animation) => {
    setPlaying(animation.uuid === playingUuid ? null : animation.uuid);
  };

  const changeAnimationName = (animation) => {
    if (name.length) {
      animation.name = name;
      changeName(animation);
    }
    setName("");
    setEditingId(null);
  };

  const removeAnimation = (animationId) => {
    if (animationId === playingUuid) setPlaying(null);
    deleteAnimation(animationId);
  };

  return (
    <>
      <div className="anim-list__head">
        <h2 className="anim-list__title">Animations ({animations.length})</h2>
        <p className="anim-list__hint">Double click to rename, click to play</p>
      </div>

      <ul className="anim-list">
        {!animations.length && (
          <li className="anim anim--empty">
            <span className="icon" aria-hidden="true">
              report
            </span>
            <span className="anim__name">No animations found</span>
          </li>
        )}

        {animations.map((item) =>
          item.uuid === editingId ? (
            <li key={item.uuid}>
              <input
                className="anim__rename"
                name="rename"
                type="text"
                placeholder="Rename"
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") changeAnimationName(item);
                  if (event.key === "Escape") {
                    setName("");
                    setEditingId(null);
                  }
                }}
                onBlur={() => changeAnimationName(item)}
                defaultValue={item.name}
                autoFocus
              />
            </li>
          ) : (
            <li
              key={item.uuid}
              className={
                item.uuid === playingUuid ? "anim anim--playing" : "anim"
              }
              onClick={() => playAnimation(item)}
              onDoubleClick={() => setEditingId(item.uuid)}
            >
              <span className="icon" aria-hidden="true">
                {item.uuid === playingUuid ? "play_arrow" : ""}
              </span>
              <span className="anim__name">{item.name}</span>
              <button
                className="anim__delete"
                type="button"
                aria-label={`Delete ${item.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  removeAnimation(item.uuid);
                }}
              >
                <span className="icon" aria-hidden="true">
                  delete
                </span>
              </button>
            </li>
          )
        )}
      </ul>

      <PlaybackBar playback={playback} />
    </>
  );
};

export default AnimationList;
