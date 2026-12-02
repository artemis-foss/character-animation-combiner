import { useContext, useEffect, useRef, useState } from "react";
import { LoopOnce, LoopRepeat } from "three";
import { Context as ModalContext } from "../context/ModelContext";

const DEFAULT_SPEED = 1;
const DEFAULT_LOOP = true;
// the scrubber only needs ~12 samples a second, no need to repaint at 60
const TICK_INTERVAL_MS = 80;

// Owns the clip currently on the mixer and exposes transport state
// (time, duration, paused, speed, loop) for the controller UI.
export default function usePlayback() {
  const {
    state: { animations, mixer, playingUuid },
    setPlaying,
  } = useContext(ModalContext);

  const actionRef = useRef(null);
  const [time, setTime] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [loop, setLoop] = useState(DEFAULT_LOOP);

  const clip = animations.find((item) => item.uuid === playingUuid) ?? null;
  const duration = clip?.duration ?? 0;

  // (re)bind the action whenever the selection changes
  useEffect(() => {
    const previous = actionRef.current;
    if (previous) previous.stop();

    if (!mixer || !clip) {
      actionRef.current = null;
      return;
    }

    const action = mixer.clipAction(clip, undefined, false);
    action.reset();
    action.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1);
    action.timeScale = speed;
    action.paused = paused;
    action.play();

    actionRef.current = action;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, playingUuid]);

  useEffect(() => {
    if (actionRef.current) actionRef.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    if (actionRef.current) actionRef.current.timeScale = speed;
  }, [speed]);

  useEffect(() => {
    const action = actionRef.current;
    if (!action) return;
    action.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1);
  }, [loop, playingUuid]);

  // mirror the action clock into state so the scrubber follows playback
  useEffect(() => {
    if (!clip || paused) return;

    let frame = 0;
    let last = 0;
    const pump = (now) => {
      frame = requestAnimationFrame(pump);
      if (now - last < TICK_INTERVAL_MS) return;
      last = now;
      const action = actionRef.current;
      if (action) setTime(action.time);
    };

    frame = requestAnimationFrame(pump);
    return () => cancelAnimationFrame(frame);
  }, [clip, paused]);

  const seek = (seconds) => {
    const action = actionRef.current;
    if (!action || !duration) return;
    const next = Math.max(0, Math.min(seconds, duration));
    action.time = next;
    setTime(next);
  };

  const toggle = () => setPaused((value) => !value);

  const stop = () => setPlaying(null);

  return {
    clip,
    duration,
    time,
    paused,
    speed,
    loop,
    hasClip: Boolean(clip),
    setPaused,
    toggle,
    setSpeed,
    setLoop,
    seek,
    stop,
  };
}
