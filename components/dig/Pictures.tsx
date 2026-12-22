"use client";

import { useEffect, useRef } from "react";
import { useDone } from "@/components/learn/progress";
import { useYou } from "./progress";
import type { BonesProps, SceneName } from "./pictures";

// The canvases. The page paints first, in the right colours; the drawing code follows in a file of its own and fills
// them in. They're all decoration: everything they show is also said in words beside them.

type Kept = { redraw: () => void; stop: () => void };
type Drawer = typeof import("./pictures");

/** draws on a canvas for as long as it's on the page */
function useDrawing<T extends Kept>(start: (cv: HTMLCanvasElement, draw: Drawer) => T, ...redrawOn: unknown[]) {
  const cv = useRef<HTMLCanvasElement>(null);
  const pic = useRef<T>(null);
  const begin = useRef(start);
  useEffect(() => {
    let gone = false;
    void import("./pictures").then((m) => {
      if (!gone && cv.current) pic.current = begin.current(cv.current, m);
    });
    return () => {
      gone = true;
      pic.current?.stop();
      pic.current = null;
    };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => pic.current?.redraw(), redrawOn);
  return { cv, pic };
}

export function Scene({ name, dinos = [] }: { name: SceneName; /** who's in it, by name; nobody named means you */ dinos?: string[] }) {
  const { cv } = useDrawing((c, m) => m.scene(c, name, dinos));
  return <canvas ref={cv} aria-hidden="true" className="land" />;
}

export function Talker() {
  const you = useYou();
  const now = useRef(you);
  now.current = you;
  const { cv } = useDrawing((c, m) => m.talker(c, () => now.current), you);
  return <canvas ref={cv} aria-hidden="true" className="me" />;
}

export function Bucket() {
  const you = useYou();
  const now = useRef(you);
  now.current = you;
  const { cv } = useDrawing((c, m) => m.bucket(c, () => now.current), you);
  return <canvas ref={cv} aria-hidden="true" />;
}

/** one animal, breathing, wherever a course needs a face */
export function Animal({ name }: { name: string }) {
  const { cv } = useDrawing((c, m) => m.animal(c, name));
  return <canvas ref={cv} aria-hidden="true" className="beast" />;
}

/** the animal a word makes when our AI reads its spelling */
export function WordAnimal({ word }: { word: string }) {
  const { cv } = useDrawing((c, m) => m.word(c, word));
  return <canvas ref={cv} aria-hidden="true" />;
}

type Props = Pick<BonesProps, "rock" | "dino" | "lessons"> & {
  hot?: number;
  /** which lesson's bone the pointer is on, or -1 */
  onHot?: (lesson: number) => void;
  onPick?: (lesson: number, touch: boolean) => void;
};
export function Bones({ rock, dino, lessons, hot = -1, onHot, onPick }: Props) {
  const you = useYou();
  const done = useDone();
  const props = useRef<BonesProps>({ rock, dino, lessons, done, you, hot });
  props.current = { rock, dino, lessons, done, you, hot };
  const { cv, pic } = useDrawing((c, m) => m.bones(c, () => props.current), done, you, hot);
  const at = (e: React.PointerEvent | React.MouseEvent) => pic.current?.at(e.clientX, e.clientY) ?? -1;
  return (
    <canvas
      ref={cv}
      aria-hidden="true"
      className={hot >= 0 && lessons[hot] && onPick ? "can" : undefined}
      onPointerMove={onHot && ((e) => onHot(at(e)))}
      onPointerLeave={onHot && (() => onHot(-1))}
      onClick={
        onPick &&
        ((e) => {
          const i = at(e);
          if (i >= 0) onPick(i, (e.nativeEvent as PointerEvent).pointerType === "touch");
        })
      }
    />
  );
}
