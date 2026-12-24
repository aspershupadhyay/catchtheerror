"use client";

import { lazy, type ComponentType } from "react";
import { Arrows as ArrowsHere } from "./tools/Arrows";
import { Attend as AttendHere } from "./tools/Attend";
import { Bits as BitsHere } from "./tools/Bits";
import { Blocks as BlocksHere } from "./tools/Blocks";
import { Combine as CombineHere } from "./tools/Combine";
import { Convolve as ConvolveHere } from "./tools/Convolve";
import { Descend as DescendHere } from "./tools/Descend";
import { Glue as GlueHere } from "./tools/Glue";
import { Knob as KnobHere } from "./tools/Knob";
import { Learner as LearnerHere } from "./tools/Learner";
import { Network as NetworkHere } from "./tools/Network";
import { Neuron as NeuronHere } from "./tools/Neuron";
import { Reshape as ReshapeHere } from "./tools/Reshape";
import { Sampler as SamplerHere } from "./tools/Sampler";
import { Slope as SlopeHere } from "./tools/Slope";
import { Space as SpaceHere } from "./tools/Space";
import { Wager as WagerHere } from "./tools/Wager";
import { Flow as FlowHere, Pieces as PiecesHere, Runs as RunsHere } from "./Motion";
import { Steps as StepsHere, TemperatureDial as TemperatureDialHere } from "./Interactive";
import { BlastRadius as BlastRadiusHere, CompoundingCalc as CompoundingCalcHere, LeadCheck as LeadCheckHere, TokenCost as TokenCostHere, UrlAnatomy as UrlAnatomyHere } from "../Calculators";

// The parts of a lesson you can play with, each in a file of its own that only the lessons with it load. Together they're more than half of
// our own code, and most lessons have one or two. A new tool goes in this list and in mdx-components.tsx.
//
// On the server a tool is simply there, so it's in the page's HTML in its place, where a reader, a search engine or an assistant finds it.
// In the browser its code comes separately: the build sees `typeof window` and leaves out the first half of each line, so it has to be
// written out in each. There's no <Suspense> round them on
// purpose: React would move what's inside to the end of the page's HTML.
/** the same function round it on both sides: what the server hands the browser has to be one, and not something that's still on its way */
function tool<P extends object>(here: ComponentType<P> | null, load: () => Promise<ComponentType<P>>) {
  const Tool = (here ?? lazy(async () => ({ default: await load() }))) as ComponentType<P>;
  return function LessonTool(props: P) {
    return <Tool {...props} />;
  };
}

export const Arrows = tool(typeof window === "undefined" ? ArrowsHere : null, () => import("./tools/Arrows").then((m) => m.Arrows));
export const Attend = tool(typeof window === "undefined" ? AttendHere : null, () => import("./tools/Attend").then((m) => m.Attend));
export const Bits = tool(typeof window === "undefined" ? BitsHere : null, () => import("./tools/Bits").then((m) => m.Bits));
export const Blocks = tool(typeof window === "undefined" ? BlocksHere : null, () => import("./tools/Blocks").then((m) => m.Blocks));
export const Combine = tool(typeof window === "undefined" ? CombineHere : null, () => import("./tools/Combine").then((m) => m.Combine));
export const Convolve = tool(typeof window === "undefined" ? ConvolveHere : null, () => import("./tools/Convolve").then((m) => m.Convolve));
export const Descend = tool(typeof window === "undefined" ? DescendHere : null, () => import("./tools/Descend").then((m) => m.Descend));
export const Glue = tool(typeof window === "undefined" ? GlueHere : null, () => import("./tools/Glue").then((m) => m.Glue));
export const Knob = tool(typeof window === "undefined" ? KnobHere : null, () => import("./tools/Knob").then((m) => m.Knob));
export const Learner = tool(typeof window === "undefined" ? LearnerHere : null, () => import("./tools/Learner").then((m) => m.Learner));
export const Network = tool(typeof window === "undefined" ? NetworkHere : null, () => import("./tools/Network").then((m) => m.Network));
export const Neuron = tool(typeof window === "undefined" ? NeuronHere : null, () => import("./tools/Neuron").then((m) => m.Neuron));
export const Reshape = tool(typeof window === "undefined" ? ReshapeHere : null, () => import("./tools/Reshape").then((m) => m.Reshape));
export const Sampler = tool(typeof window === "undefined" ? SamplerHere : null, () => import("./tools/Sampler").then((m) => m.Sampler));
export const Slope = tool(typeof window === "undefined" ? SlopeHere : null, () => import("./tools/Slope").then((m) => m.Slope));
export const Space = tool(typeof window === "undefined" ? SpaceHere : null, () => import("./tools/Space").then((m) => m.Space));
export const Wager = tool(typeof window === "undefined" ? WagerHere : null, () => import("./tools/Wager").then((m) => m.Wager));
export const Flow = tool(typeof window === "undefined" ? FlowHere : null, () => import("./Motion").then((m) => m.Flow));
export const Runs = tool(typeof window === "undefined" ? RunsHere : null, () => import("./Motion").then((m) => m.Runs));
export const Pieces = tool(typeof window === "undefined" ? PiecesHere : null, () => import("./Motion").then((m) => m.Pieces));
export const Steps = tool(typeof window === "undefined" ? StepsHere : null, () => import("./Interactive").then((m) => m.Steps));
export const TemperatureDial = tool(typeof window === "undefined" ? TemperatureDialHere : null, () => import("./Interactive").then((m) => m.TemperatureDial));
export const CompoundingCalc = tool(typeof window === "undefined" ? CompoundingCalcHere : null, () => import("../Calculators").then((m) => m.CompoundingCalc));
export const TokenCost = tool(typeof window === "undefined" ? TokenCostHere : null, () => import("../Calculators").then((m) => m.TokenCost));
export const UrlAnatomy = tool(typeof window === "undefined" ? UrlAnatomyHere : null, () => import("../Calculators").then((m) => m.UrlAnatomy));
export const BlastRadius = tool(typeof window === "undefined" ? BlastRadiusHere : null, () => import("../Calculators").then((m) => m.BlastRadius));
export const LeadCheck = tool(typeof window === "undefined" ? LeadCheckHere : null, () => import("../Calculators").then((m) => m.LeadCheck));
