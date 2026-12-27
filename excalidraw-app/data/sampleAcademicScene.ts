import {
  COLOR_PALETTE,
  FONT_FAMILY,
  ROUNDNESS,
  STROKE_WIDTH,
  VERTICAL_ALIGN,
  type FontFamily,
  type FontStyle,
  type FontWeight,
  type StrokeStyle,
} from "@excalidraw/common";
import {
  newArrowElement,
  newElement,
  newLinearElement,
  newTextElement,
} from "@excalidraw/element";
import { pointFrom, type LocalPoint } from "@excalidraw/math";

import type {
  Arrowhead,
  ExcalidrawElement,
  NonDeleted,
  VerticalAlign,
} from "@excalidraw/element/types";

const C = {
  ink: "#1a202b",
  slateStroke: "#2d3748",
  slateMuted: "#465469",
  slateLight: "#64748b",
  slateFill: "#ebf1f7",
  blueStroke: "#4a6fa5",
  blueDark: "#2a5b8b",
  blueFill: "#e3ecf5",
  blueDeepFill: "#d9e7f5",
  greenStroke: "#448059",
  greenDark: "#2e7d32",
  greenFill: "#e2efe6",
  purpleStroke: "#6e5299",
  purpleDark: "#5b3d8a",
  purpleFill: "#ece4f5",
  redStroke: "#a64d4d",
  redDark: "#8c2f2f",
  redFill: "#f7e7e7",
  ochre: "#8b4512",
  ochreLight: "#b06522",
  white: "#ffffff",
  cardBorder: "#2d3748",
};

let seq = 0;
const uid = (prefix: string) => `rd-sample-${prefix}-${++seq}`;

const withId = <T extends NonDeleted<ExcalidrawElement>>(
  el: T,
  id: string,
): T => ({ ...el, id } as T);

const rect = (opts: {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke?: string;
  fill?: string;
  sw?: number;
  style?: StrokeStyle;
  radius?: number | null;
  label?: string;
  labelColor?: string;
  labelSize?: number;
  labelWeight?: FontWeight;
  labelFont?: FontFamily;
}): NonDeleted<ExcalidrawElement>[] => {
  const id = uid("rect");
  const txtId = opts.label ? uid("txt") : undefined;
  const box = withId(
    newElement({
      type: "rectangle",
      x: opts.x,
      y: opts.y,
      width: opts.w,
      height: opts.h,
      strokeColor: opts.stroke ?? C.slateStroke,
      backgroundColor: opts.fill ?? C.slateFill,
      fillStyle: "solid",
      strokeWidth: opts.sw ?? STROKE_WIDTH.medium,
      strokeStyle: opts.style ?? "solid",
      roughness: 0,
      roundness:
        opts.radius === null
          ? null
          : { type: ROUNDNESS.ADAPTIVE_RADIUS, value: opts.radius ?? 10 },
      boundElements: txtId ? [{ id: txtId, type: "text" }] : null,
    }),
    id,
  );
  if (!opts.label || !txtId) {
    return [box];
  }
  const txtEl = withId(
    newTextElement({
      x: opts.x + opts.w / 2,
      y: opts.y + opts.h / 2,
      text: opts.label,
      strokeColor: opts.labelColor ?? opts.stroke ?? C.ink,
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      fontSize: opts.labelSize ?? 15,
      fontFamily: opts.labelFont ?? FONT_FAMILY.Inter,
      fontWeight: opts.labelWeight ?? "bold",
      textAlign: "center",
      verticalAlign: VERTICAL_ALIGN.MIDDLE,
      containerId: id,
    }),
    txtId,
  );
  return [box, txtEl];
};

const txt = (opts: {
  x: number;
  y: number;
  text: string;
  color?: string;
  size?: number;
  font?: FontFamily;
  weight?: FontWeight;
  style?: FontStyle;
  align?: "left" | "center" | "right";
  valign?: VerticalAlign;
}): NonDeleted<ExcalidrawElement> =>
  withId(
    newTextElement({
      x: opts.x,
      y: opts.y,
      text: opts.text,
      strokeColor: opts.color ?? C.ink,
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      fontSize: opts.size ?? 14,
      fontFamily: opts.font ?? FONT_FAMILY.Inter,
      fontWeight: opts.weight,
      fontStyle: opts.style,
      textAlign: opts.align ?? "left",
      verticalAlign: opts.valign ?? VERTICAL_ALIGN.TOP,
    }),
    uid("text"),
  );

const arrow = (opts: {
  points: [number, number][];
  color?: string;
  sw?: number;
  style?: StrokeStyle;
  curved?: boolean;
  startHead?: Arrowhead | null;
  endHead?: Arrowhead | null;
  label?: string;
  labelColor?: string;
  labelSize?: number;
  labelWeight?: FontWeight;
}): NonDeleted<ExcalidrawElement>[] => {
  const [x0, y0] = opts.points[0];
  const rel = opts.points.map(([px, py]) =>
    pointFrom<LocalPoint>(px - x0, py - y0),
  );
  const xs = rel.map((p) => p[0]);
  const ys = rel.map((p) => p[1]);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  const id = uid("arrow");
  const txtId = opts.label ? uid("albl") : undefined;

  const el = withId(
    newArrowElement({
      type: "arrow",
      x: x0,
      y: y0,
      width,
      height,
      points: rel,
      strokeColor: opts.color ?? C.slateStroke,
      backgroundColor: "transparent",
      strokeWidth: opts.sw ?? STROKE_WIDTH.medium,
      strokeStyle: opts.style ?? "solid",
      roughness: 0,
      roundness: opts.curved ? { type: ROUNDNESS.PROPORTIONAL_RADIUS } : null,
      startArrowhead: opts.startHead ?? null,
      endArrowhead: opts.endHead === undefined ? "triangle" : opts.endHead,
      boundElements: txtId ? [{ id: txtId, type: "text" }] : null,
    }),
    id,
  );

  if (!opts.label || !txtId) {
    return [el];
  }
  const midX = x0 + (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = y0 + (Math.min(...ys) + Math.max(...ys)) / 2;
  const labelEl = withId(
    newTextElement({
      x: midX,
      y: midY,
      text: opts.label,
      strokeColor: opts.labelColor ?? opts.color ?? C.ink,
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      fontSize: opts.labelSize ?? 13,
      fontFamily: FONT_FAMILY.Inter,
      fontWeight: opts.labelWeight ?? "bold",
      textAlign: "center",
      verticalAlign: VERTICAL_ALIGN.MIDDLE,
      containerId: id,
    }),
    txtId,
  );
  return [el, labelEl];
};

const line = (opts: {
  points: [number, number][];
  color?: string;
  sw?: number;
  style?: StrokeStyle;
}): NonDeleted<ExcalidrawElement> => {
  const [x0, y0] = opts.points[0];
  const rel = opts.points.map(([px, py]) =>
    pointFrom<LocalPoint>(px - x0, py - y0),
  );
  const xs = rel.map((p) => p[0]);
  const ys = rel.map((p) => p[1]);
  return withId(
    newLinearElement({
      type: "line",
      x: x0,
      y: y0,
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      points: rel,
      strokeColor: opts.color ?? C.slateStroke,
      backgroundColor: "transparent",
      strokeWidth: opts.sw ?? STROKE_WIDTH.medium,
      strokeStyle: opts.style ?? "solid",
      roughness: 0,
      roundness: null,
    }),
    uid("line"),
  );
};

const circle = (opts: {
  cx: number;
  cy: number;
  r: number;
  stroke?: string;
  fill?: string;
  sw?: number;
}): NonDeleted<ExcalidrawElement> =>
  withId(
    newElement({
      type: "ellipse",
      x: opts.cx - opts.r,
      y: opts.cy - opts.r,
      width: opts.r * 2,
      height: opts.r * 2,
      strokeColor: opts.stroke ?? C.slateStroke,
      backgroundColor: opts.fill ?? C.slateFill,
      fillStyle: "solid",
      strokeWidth: opts.sw ?? 2.25,
      roughness: 0,
    }),
    uid("circle"),
  );

const dbCylinder = (
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
): NonDeleted<ExcalidrawElement>[] => {
  const capH = 14;
  const bodyTop = y + capH / 2;
  const bodyH = h - capH;
  return [
    withId(
      newElement({
        type: "ellipse",
        x,
        y: y + h - capH,
        width: w,
        height: capH,
        strokeColor: C.slateStroke,
        backgroundColor: "#e7ecf5",
        fillStyle: "solid",
        strokeWidth: STROKE_WIDTH.medium,
        roughness: 0,
      }),
      uid("db-bot"),
    ),
    withId(
      newElement({
        type: "rectangle",
        x,
        y: bodyTop,
        width: w,
        height: bodyH,
        strokeColor: "transparent",
        backgroundColor: "#e7ecf5",
        fillStyle: "solid",
        strokeWidth: STROKE_WIDTH.thin,
        roughness: 0,
        roundness: null,
      }),
      uid("db-body"),
    ),
    line({
      points: [
        [x, bodyTop],
        [x, bodyTop + bodyH],
      ],
      color: C.slateStroke,
    }),
    line({
      points: [
        [x + w, bodyTop],
        [x + w, bodyTop + bodyH],
      ],
      color: C.slateStroke,
    }),
    withId(
      newElement({
        type: "ellipse",
        x,
        y,
        width: w,
        height: capH,
        strokeColor: C.slateStroke,
        backgroundColor: "#dbe4f1",
        fillStyle: "solid",
        strokeWidth: STROKE_WIDTH.medium,
        roughness: 0,
      }),
      uid("db-top"),
    ),
    txt({
      x: x + w / 2,
      y: bodyTop + bodyH / 2 + 4,
      text: label,
      color: C.ink,
      size: 14,
      weight: "bold",
      align: "center",
      valign: VERTICAL_ALIGN.MIDDLE,
    }),
  ];
};

const criticBlock = (opts: {
  x: number;
  y: number;
  rows: Array<{
    id: string;
    idColor: string;
    critic: string;
    ok: boolean;
  }>;
  leftChecks?: boolean;
}): NonDeleted<ExcalidrawElement>[] => {
  const els: NonDeleted<ExcalidrawElement>[] = [];
  const rowH = 18;
  opts.rows.forEach((row, idx) => {
    const ry = opts.y + idx * rowH;
    const mark = row.ok ? "✓" : "✗";
    const markColor = row.ok ? C.greenDark : C.redDark;
    if (opts.leftChecks) {
      els.push(
        txt({
          x: opts.x,
          y: ry,
          text: mark,
          color: markColor,
          size: 13,
          weight: "bold",
        }),
        txt({
          x: opts.x + 18,
          y: ry,
          text: row.critic,
          color: C.ochre,
          size: 12,
          weight: "semibold",
        }),
        txt({
          x: opts.x + 76,
          y: ry,
          text: row.id,
          color: row.idColor,
          size: 12,
          weight: "bold",
        }),
      );
    } else {
      els.push(
        txt({
          x: opts.x,
          y: ry,
          text: row.id,
          color: row.idColor,
          size: 12,
          weight: "bold",
        }),
        txt({
          x: opts.x + 38,
          y: ry,
          text: row.critic,
          color: C.ochre,
          size: 12,
          weight: "semibold",
        }),
        txt({
          x: opts.x + 102,
          y: ry,
          text: mark,
          color: markColor,
          size: 13,
          weight: "bold",
        }),
      );
    }
  });
  return els;
};

/**
 * Generates a complete, publication-grade multi-panel academic architecture
 * figure modeled on ResearchDraw's reference aesthetic.
 */
export const createSampleAcademicScene = (): {
  elements: NonDeleted<ExcalidrawElement>[];
  appState: { viewBackgroundColor: string };
} => {
  seq = 0;
  const elements: NonDeleted<ExcalidrawElement>[] = [];

  // ---------------------------------------------------------------------------
  // (a) Top Macro-Depth Scaling Band
  // ---------------------------------------------------------------------------
  elements.push(
    ...arrow({
      points: [
        [24, 24],
        [1336, 24],
      ],
      color: C.ochre,
      sw: 2,
      startHead: "triangle",
      endHead: "triangle",
      label: "  Scaling Macro-Depth  ",
      labelColor: C.ochre,
      labelSize: 18,
      labelWeight: "bold",
    }),
    txt({
      x: 24,
      y: 42,
      text: "(a)",
      color: C.slateMuted,
      size: 14,
      weight: "semibold",
    }),
  );

  // Epoch timeline boxes
  const epochs = [
    { x: 24, label: "epoch 0", active: false },
    { x: 274, label: "epoch 1", active: false },
    { x: 754, label: "epoch e", active: true },
    { x: 1004, label: "epoch e+1", active: false },
  ];

  for (const ep of epochs) {
    elements.push(
      txt({
        x: ep.x + 76,
        y: 82,
        text: ep.label,
        color: ep.active ? C.blueDark : C.ink,
        size: 15,
        weight: "bold",
        align: "center",
      }),
      ...rect({
        x: ep.x,
        y: 108,
        w: 152,
        h: 44,
        stroke: ep.active ? C.blueDark : C.slateStroke,
        fill: ep.active ? C.blueDeepFill : C.slateFill,
        label: "• • •",
        labelColor: ep.active ? C.blueDark : C.ink,
        labelSize: 15,
        labelWeight: "bold",
      }),
    );
  }

  // Inter-epoch arrows + ellipses
  elements.push(
    ...arrow({
      points: [
        [178, 130],
        [270, 130],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [428, 130],
        [566, 130],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    txt({
      x: 604,
      y: 120,
      text: "• • •",
      color: C.ink,
      size: 16,
      weight: "bold",
      align: "center",
    }),
    ...arrow({
      points: [
        [636, 130],
        [750, 130],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [908, 130],
        [1000, 130],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [1158, 130],
        [1284, 130],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    txt({
      x: 1314,
      y: 120,
      text: "• • •",
      color: C.ink,
      size: 16,
      weight: "bold",
      align: "center",
    }),
  );

  // Evolver agents curving into epoch transitions
  const evolverXs = [212, 464, 704, 954, 1208];
  for (const ex of evolverXs) {
    elements.push(
      txt({
        x: ex - 10,
        y: 52,
        text: "evolver",
        color: C.ochreLight,
        size: 15,
        weight: "bold",
        align: "center",
      }),
      ...arrow({
        points: [
          [ex + 2, 74],
          [ex + 10, 108],
          [ex + 44, 126],
        ],
        color: C.slateStroke,
        sw: 1.5,
        curved: true,
        endHead: "triangle",
      }),
    );
  }

  // ON_EPOCH annotation
  elements.push(
    txt({
      x: 508,
      y: 74,
      text: "ON_EPOCH",
      color: C.ink,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 508,
      y: 89,
      text: "reads unified DB\nupdate YAML",
      color: C.slateMuted,
      size: 11,
    }),
  );

  // Zoom-in callout from epoch e into main lower panel
  elements.push(
    line({
      points: [
        [784, 154],
        [720, 182],
      ],
      color: C.blueStroke,
      sw: 1,
      style: "dashed",
    }),
    line({
      points: [
        [876, 154],
        [940, 182],
      ],
      color: C.blueStroke,
      sw: 1,
      style: "dashed",
    }),
    ...arrow({
      points: [
        [830, 154],
        [830, 178],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
  );

  // ---------------------------------------------------------------------------
  // Main Lower Container Frame (b) + (c)
  // ---------------------------------------------------------------------------
  elements.push(
    ...rect({
      x: 20,
      y: 182,
      w: 1320,
      h: 572,
      stroke: C.cardBorder,
      fill: C.white,
      sw: 1.75,
      radius: 14,
    }),
    txt({
      x: 38,
      y: 194,
      text: "(b) Dynamic Verifiable Contracts (YAML Goal-DAG & Rubrics)",
      color: C.ink,
      size: 16,
      weight: "bold",
    }),
    txt({
      x: 1018,
      y: 194,
      text: "(c) Parallel Execution & Verification",
      color: C.ink,
      size: 16,
      weight: "bold",
    }),
  );

  // ---------------------------------------------------------------------------
  // (b) Left Dashed Subsystem Box: Goal-DAG & Rubrics
  // ---------------------------------------------------------------------------
  elements.push(
    ...rect({
      x: 38,
      y: 222,
      w: 544,
      h: 468,
      stroke: C.slateMuted,
      fill: "transparent",
      sw: 1.5,
      style: "dashed",
      radius: 10,
    }),
    txt({
      x: 132,
      y: 234,
      text: "global_rubrics",
      color: C.ink,
      size: 14,
      weight: "bold",
      align: "center",
    }),
    ...rect({
      x: 58,
      y: 256,
      w: 152,
      h: 54,
      stroke: C.slateMuted,
      fill: "#f2f4f5",
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 72,
      y: 266,
      text: "R0.1\nR0.2",
      color: C.ink,
      size: 13,
      weight: "bold",
    }),
    txt({
      x: 112,
      y: 266,
      text: "Global\nGlobal",
      color: C.slateStroke,
      size: 13,
    }),
    txt({
      x: 458,
      y: 234,
      text: "rubrics",
      color: C.ink,
      size: 14,
      weight: "bold",
      align: "center",
    }),
    // R1.x Blue Rubric Card
    ...rect({
      x: 374,
      y: 256,
      w: 170,
      h: 92,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 388,
      y: 266,
      text: "R1.1\nR1.2\nR1.3\nR1.4",
      color: C.blueDark,
      size: 13,
      weight: "bold",
    }),
    txt({
      x: 432,
      y: 266,
      text: "Regression\nRegression\nOnce\nOnce",
      color: C.ink,
      size: 13,
    }),
    // R2.x Green Rubric Card
    ...rect({
      x: 58,
      y: 358,
      w: 170,
      h: 92,
      stroke: C.greenStroke,
      fill: C.greenFill,
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 72,
      y: 368,
      text: "R2.1\nR2.2\nR2.3\nR2.4",
      color: C.greenDark,
      size: 13,
      weight: "bold",
    }),
    txt({
      x: 116,
      y: 368,
      text: "Once\nRegression\nOnce\nRegression",
      color: C.ink,
      size: 13,
    }),
    // R3.x Purple Rubric Card
    ...rect({
      x: 390,
      y: 372,
      w: 168,
      h: 76,
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 404,
      y: 382,
      text: "R3.1\nR3.2\nR3.3",
      color: C.purpleDark,
      size: 13,
      weight: "bold",
    }),
    txt({
      x: 448,
      y: 382,
      text: "Regression\nRegression\nOnce",
      color: C.ink,
      size: 13,
    }),
  );

  // Goal-DAG nodes & connectors
  elements.push(
    // Connector lines from rubric cards to goal nodes
    line({
      points: [
        [410, 348],
        [334, 392],
      ],
      color: C.blueStroke,
      sw: 1.5,
    }),
    line({
      points: [
        [176, 450],
        [210, 496],
      ],
      color: C.greenStroke,
      sw: 1.5,
    }),
    line({
      points: [
        [446, 448],
        [406, 496],
      ],
      color: C.purpleStroke,
      sw: 1.5,
    }),
    // Goal nodes
    ...rect({
      x: 266,
      y: 392,
      w: 92,
      h: 34,
      stroke: C.blueStroke,
      fill: C.blueFill,
      label: "goal-1",
      labelColor: C.blueDark,
      labelSize: 14,
      radius: 8,
    }),
    ...rect({
      x: 178,
      y: 496,
      w: 92,
      h: 34,
      stroke: C.greenStroke,
      fill: C.greenFill,
      label: "goal-2",
      labelColor: C.greenDark,
      labelSize: 14,
      radius: 8,
    }),
    ...rect({
      x: 344,
      y: 496,
      w: 92,
      h: 34,
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      label: "goal-3",
      labelColor: C.purpleDark,
      labelSize: 14,
      radius: 8,
    }),
    ...rect({
      x: 238,
      y: 632,
      w: 92,
      h: 34,
      stroke: C.redStroke,
      fill: C.redFill,
      label: "goal-4",
      labelColor: C.redDark,
      labelSize: 14,
      radius: 8,
    }),
    ...rect({
      x: 410,
      y: 582,
      w: 92,
      h: 34,
      stroke: C.redStroke,
      fill: C.redFill,
      label: "goal-5",
      labelColor: C.redDark,
      labelSize: 14,
      radius: 8,
    }),
    // Auxiliary ellipsis nodes
    ...rect({
      x: 112,
      y: 582,
      w: 62,
      h: 36,
      stroke: C.slateMuted,
      fill: C.slateFill,
      label: "• • •",
      labelColor: C.ink,
      labelSize: 13,
      radius: 8,
    }),
    ...rect({
      x: 500,
      y: 522,
      w: 62,
      h: 36,
      stroke: C.slateMuted,
      fill: C.slateFill,
      label: "• • •",
      labelColor: C.ink,
      labelSize: 13,
      radius: 8,
    }),
    // Goal DAG edges
    ...arrow({
      points: [
        [296, 428],
        [236, 494],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [328, 428],
        [378, 494],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [232, 532],
        [272, 630],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [376, 532],
        [298, 630],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    ...arrow({
      points: [
        [332, 642],
        [408, 608],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    line({
      points: [
        [174, 610],
        [238, 640],
      ],
      color: C.slateLight,
      sw: 1.5,
    }),
    line({
      points: [
        [506, 558],
        [480, 582],
      ],
      color: C.slateLight,
      sw: 1.5,
    }),
  );

  // Bottom Trajectory -> Unified DB cylinder
  elements.push(
    txt({
      x: 62,
      y: 714,
      text: "Actor & Critic trajectories",
      color: C.ink,
      size: 14,
      weight: "semibold",
    }),
    ...arrow({
      points: [
        [278, 722],
        [408, 722],
      ],
      color: C.slateMuted,
      sw: 1.5,
      style: "dashed",
    }),
    ...dbCylinder(424, 698, 144, 44, "unified DB"),
  );

  // ---------------------------------------------------------------------------
  // (c) Parallel Execution & Verification (Git Commit Graph + Critics)
  // ---------------------------------------------------------------------------
  const mainX = 898;
  const c0Y = 246;
  const c1Y = 456;
  const c2Y = 638;
  const c3Y = 714;

  // YAML arrow from (b) into main
  elements.push(
    ...arrow({
      points: [
        [584, 246],
        [mainX - 18, 246],
      ],
      color: C.ink,
      sw: 1.75,
    }),
    txt({
      x: 704,
      y: 224,
      text: "YAML",
      color: C.ink,
      size: 14,
      weight: "bold",
    }),
    txt({
      x: mainX,
      y: 214,
      text: "main",
      color: C.ink,
      size: 15,
      weight: "bold",
      align: "center",
    }),
    // Time indicator
    ...arrow({
      points: [
        [mainX + 26, 236],
        [mainX + 26, 272],
      ],
      color: C.slateMuted,
      sw: 1.25,
    }),
    txt({
      x: mainX + 34,
      y: 244,
      text: "time",
      color: C.slateMuted,
      size: 12,
    }),
  );

  // Main trunk vertical arrows
  elements.push(
    ...arrow({
      points: [
        [mainX, c0Y + 14],
        [mainX, c1Y - 14],
      ],
      color: C.ink,
      sw: 2,
    }),
    ...arrow({
      points: [
        [mainX, c1Y + 14],
        [mainX, c2Y - 14],
      ],
      color: C.ink,
      sw: 2,
    }),
    ...arrow({
      points: [
        [mainX, c2Y + 14],
        [mainX, c3Y - 14],
      ],
      color: C.ink,
      sw: 2,
    }),
    // Main commit circles
    circle({ cx: mainX, cy: c0Y, r: 11, stroke: C.ink, fill: C.slateFill }),
    circle({ cx: mainX, cy: c1Y, r: 11, stroke: C.ink, fill: C.slateFill }),
    circle({ cx: mainX, cy: c2Y, r: 11, stroke: C.ink, fill: C.slateFill }),
    circle({ cx: mainX, cy: c3Y, r: 11, stroke: C.ink, fill: C.slateFill }),
    txt({
      x: mainX + 16,
      y: 726,
      text: "→ goal-5 (full regression)\n→ end of epoch e",
      color: C.redDark,
      size: 11,
      weight: "semibold",
    }),
  );

  // Actor-1 branch (Blue)
  const a1X = 824;
  const a1Y1 = 304;
  const a1Y2 = 398;
  elements.push(
    ...arrow({
      points: [
        [mainX - 11, c0Y + 4],
        [846, 266],
        [a1X, a1Y1 - 12],
      ],
      color: C.blueStroke,
      sw: 2,
      curved: true,
    }),
    ...arrow({
      points: [
        [a1X, a1Y1 + 12],
        [a1X, a1Y2 - 12],
      ],
      color: C.blueStroke,
      sw: 2,
    }),
    ...arrow({
      points: [
        [a1X + 6, a1Y2 + 10],
        [844, 438],
        [mainX - 12, c1Y - 4],
      ],
      color: C.blueStroke,
      sw: 2,
      curved: true,
    }),
    circle({ cx: a1X, cy: a1Y1, r: 10, stroke: C.blueDark, fill: C.blueFill }),
    circle({ cx: a1X, cy: a1Y2, r: 10, stroke: C.blueDark, fill: C.blueFill }),
    txt({
      x: a1X - 58,
      y: a1Y1 - 8,
      text: "actor-1",
      color: C.blueDark,
      size: 13,
      weight: "bold",
    }),
    // Failed submit arrow + check arrow 1
    ...arrow({
      points: [
        [a1X + 10, a1Y1 + 8],
        [a1X + 60, a1Y1 + 42],
      ],
      color: C.blueStroke,
      sw: 1.5,
      style: "dashed",
      endHead: null,
    }),
    txt({
      x: a1X + 62,
      y: a1Y1 + 36,
      text: "✗",
      color: C.redDark,
      size: 12,
      weight: "bold",
    }),
    ...arrow({
      points: [
        [a1X + 10, a1Y1 + 26],
        [1086, a1Y1 + 26],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
    txt({
      x: a1X + 14,
      y: a1Y1 + 9,
      text: "submit",
      color: C.blueDark,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 912,
      y: 282,
      text: "diff vs main",
      color: C.slateMuted,
      size: 11,
    }),
    txt({
      x: 912,
      y: 298,
      text: "+a.py 1-50\n+b.py 1-120",
      color: C.ink,
      size: 11,
      font: FONT_FAMILY["JetBrains Mono"],
    }),
    txt({
      x: 1016,
      y: 310,
      text: "check ✗",
      color: C.ink,
      size: 12,
      weight: "bold",
    }),
    // Passing check arrow 2 + highlighted diff pill
    ...arrow({
      points: [
        [a1X + 10, a1Y2 + 34],
        [1086, a1Y2 + 34],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
    txt({
      x: a1X + 14,
      y: a1Y2 + 17,
      text: "submit",
      color: C.blueDark,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 912,
      y: 374,
      text: "diff vs main",
      color: C.slateMuted,
      size: 11,
    }),
    ...rect({
      x: 910,
      y: 392,
      w: 84,
      h: 20,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.25,
      radius: 4,
      label: "+a.py 1-50",
      labelColor: C.ink,
      labelSize: 11,
      labelFont: FONT_FAMILY["JetBrains Mono"],
      labelWeight: "semibold",
    }),
    txt({
      x: 912,
      y: 416,
      text: "+b.py 1-150",
      color: C.ink,
      size: 11,
      font: FONT_FAMILY["JetBrains Mono"],
    }),
    txt({
      x: 998,
      y: 415,
      text: "check ✓",
      color: C.ink,
      size: 12,
      weight: "bold",
    }),
  );

  // ON_FAILURE & Micro-Depth evolver
  elements.push(
    txt({
      x: 726,
      y: 430,
      text: "evolver",
      color: C.ochreLight,
      size: 14,
      weight: "bold",
      align: "center",
    }),
    txt({
      x: 726,
      y: 450,
      text: "reads unified DB",
      color: C.slateMuted,
      size: 11,
      style: "italic",
      align: "center",
    }),
    ...arrow({
      points: [
        [758, 422],
        [778, 378],
        [a1X - 12, 356],
      ],
      color: C.slateLight,
      sw: 1.5,
      style: "dashed",
      curved: true,
    }),
    txt({
      x: 696,
      y: 350,
      text: "ON_FAILURE",
      color: C.ink,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 696,
      y: 364,
      text: "resume / reset",
      color: C.slateMuted,
      size: 11,
    }),
    ...arrow({
      points: [
        [682, 438],
        [588, 438],
      ],
      color: C.slateLight,
      sw: 1.5,
      style: "dashed",
    }),
    txt({
      x: 636,
      y: 404,
      text: "ON_FAILURE",
      color: C.ink,
      size: 11,
      weight: "bold",
      align: "center",
    }),
    txt({
      x: 636,
      y: 418,
      text: "update YAML",
      color: C.slateMuted,
      size: 11,
      align: "center",
    }),
    ...arrow({
      points: [
        [588, 456],
        [664, 456],
      ],
      color: C.ochre,
      sw: 1.5,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 626,
      y: 463,
      text: "Scaling\nMicro-Depth",
      color: C.ochre,
      size: 11,
      weight: "bold",
      align: "center",
    }),
  );

  // Scaling Concurrency Width bar
  elements.push(
    ...arrow({
      points: [
        [754, 514],
        [1044, 514],
      ],
      color: C.ochre,
      sw: 1.75,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 898,
      y: 496,
      text: "Scaling Concurrency Width",
      color: C.ochre,
      size: 12,
      weight: "bold",
      align: "center",
    }),
  );

  // Actor-2 branch (Green)
  const a2X = 824;
  const a2Y = 564;
  elements.push(
    ...arrow({
      points: [
        [mainX - 11, c1Y + 4],
        [844, 480],
        [a2X, a2Y - 12],
      ],
      color: C.greenStroke,
      sw: 2,
      curved: true,
    }),
    ...arrow({
      points: [
        [a2X + 4, a2Y + 11],
        [842, 616],
        [mainX - 12, c2Y - 4],
      ],
      color: C.greenStroke,
      sw: 2,
      curved: true,
    }),
    circle({ cx: a2X, cy: a2Y, r: 10, stroke: C.greenDark, fill: C.greenFill }),
    txt({
      x: a2X - 58,
      y: a2Y - 8,
      text: "actor-2",
      color: C.greenDark,
      size: 13,
      weight: "bold",
    }),
    ...arrow({
      points: [
        [a2X + 12, 602],
        [726, 602],
      ],
      color: C.greenDark,
      sw: 1.5,
    }),
    txt({
      x: a2X + 16,
      y: 585,
      text: "submit",
      color: C.greenDark,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 736,
      y: 584,
      text: "✓ check",
      color: C.ink,
      size: 12,
      weight: "bold",
    }),
    txt({
      x: 726,
      y: 608,
      text: "diff vs main",
      color: C.slateMuted,
      size: 11,
    }),
    txt({
      x: 726,
      y: 622,
      text: "+c.py 1-100",
      color: C.ink,
      size: 11,
      font: FONT_FAMILY["JetBrains Mono"],
    }),
    txt({
      x: 726,
      y: 638,
      text: "no overlap → 0 recalled",
      color: C.slateMuted,
      size: 11,
      style: "italic",
    }),
  );

  // Actor-3 branch (Purple)
  const a3X = 974;
  const a3Y1 = 564;
  const a3Y2 = 640;
  elements.push(
    ...arrow({
      points: [
        [mainX + 11, c1Y + 4],
        [956, 480],
        [a3X, a3Y1 - 12],
      ],
      color: C.purpleStroke,
      sw: 2,
      curved: true,
    }),
    ...arrow({
      points: [
        [a3X, a3Y1 + 12],
        [a3X, a3Y2 - 12],
      ],
      color: C.purpleStroke,
      sw: 2,
    }),
    ...arrow({
      points: [
        [a3X - 4, a3Y2 + 10],
        [954, 688],
        [mainX + 12, c3Y - 4],
      ],
      color: C.purpleStroke,
      sw: 2,
      curved: true,
    }),
    circle({
      cx: a3X,
      cy: a3Y1,
      r: 10,
      stroke: C.purpleDark,
      fill: C.purpleFill,
    }),
    circle({
      cx: a3X,
      cy: a3Y2,
      r: 10,
      stroke: C.purpleDark,
      fill: C.purpleFill,
    }),
    txt({
      x: a3X + 16,
      y: a3Y1 - 8,
      text: "actor-3",
      color: C.purpleDark,
      size: 13,
      weight: "bold",
    }),
    ...arrow({
      points: [
        [a3X - 8, 686],
        [1086, 686],
      ],
      color: C.purpleDark,
      sw: 1.5,
    }),
    txt({
      x: a3X - 54,
      y: 669,
      text: "submit",
      color: C.purpleDark,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 990,
      y: 632,
      text: "diff vs main",
      color: C.slateMuted,
      size: 11,
    }),
    ...rect({
      x: 988,
      y: 648,
      w: 84,
      h: 20,
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      sw: 1.25,
      radius: 4,
      label: "~a.py 20-35",
      labelColor: C.ink,
      labelSize: 11,
      labelFont: FONT_FAMILY["JetBrains Mono"],
      labelWeight: "semibold",
    }),
    txt({
      x: 990,
      y: 670,
      text: "+d.py 1-200",
      color: C.ink,
      size: 11,
      font: FONT_FAMILY["JetBrains Mono"],
    }),
    txt({
      x: 1018,
      y: 692,
      text: "check ✓",
      color: C.ink,
      size: 12,
      weight: "bold",
    }),
    // Line-History Attribution dashed curve
    ...arrow({
      points: [
        [1074, 656],
        [1098, 530],
        [1068, 410],
        [998, 401],
      ],
      color: C.purpleDark,
      sw: 1.75,
      style: "dashed",
      curved: true,
    }),
    txt({
      x: 1106,
      y: 506,
      text: "Line-History\nAttribution",
      color: C.purpleDark,
      size: 12,
      weight: "bold",
    }),
    txt({
      x: 1106,
      y: 540,
      text: "→ recalls g1 Regression\n   from latest YAML",
      color: C.slateMuted,
      size: 11,
    }),
  );

  // Critic Verification Columns
  elements.push(
    // Critic set 1 (top right — mixed pass/fail)
    ...criticBlock({
      x: 1102,
      y: 248,
      rows: [
        { id: "R0.1", idColor: C.ink, critic: "critic-1", ok: true },
        { id: "R0.2", idColor: C.ink, critic: "critic-2", ok: true },
        { id: "R1.1", idColor: C.blueDark, critic: "critic-3", ok: true },
        { id: "R1.2", idColor: C.blueDark, critic: "critic-4", ok: false },
        { id: "R1.3", idColor: C.blueDark, critic: "critic-5", ok: true },
        { id: "R1.4", idColor: C.blueDark, critic: "critic-6", ok: false },
      ],
    }),
    // Critic set 2 (mid right — all pass)
    ...criticBlock({
      x: 1102,
      y: 374,
      rows: [
        { id: "R0.1", idColor: C.ink, critic: "critic-1", ok: true },
        { id: "R0.2", idColor: C.ink, critic: "critic-2", ok: true },
        { id: "R1.1", idColor: C.blueDark, critic: "critic-3", ok: true },
        { id: "R1.2", idColor: C.blueDark, critic: "critic-4", ok: true },
        { id: "R1.3", idColor: C.blueDark, critic: "critic-5", ok: true },
        { id: "R1.4", idColor: C.blueDark, critic: "critic-6", ok: true },
      ],
    }),
    // Critic set 3 (bottom left — actor-2 green)
    ...criticBlock({
      x: 600,
      y: 550,
      leftChecks: true,
      rows: [
        { id: "R0.1", idColor: C.ink, critic: "critic-1", ok: true },
        { id: "R0.2", idColor: C.ink, critic: "critic-2", ok: true },
        { id: "R2.1", idColor: C.greenDark, critic: "critic-3", ok: true },
        { id: "R2.2", idColor: C.greenDark, critic: "critic-4", ok: true },
        { id: "R2.3", idColor: C.greenDark, critic: "critic-5", ok: true },
        { id: "R2.4", idColor: C.greenDark, critic: "critic-6", ok: true },
      ],
    }),
    // Critic set 4 (bottom right — actor-3 base + recalled)
    ...criticBlock({
      x: 1102,
      y: 590,
      rows: [
        { id: "R0.1", idColor: C.ink, critic: "critic-1", ok: true },
        { id: "R0.2", idColor: C.ink, critic: "critic-2", ok: true },
        { id: "R3.1", idColor: C.purpleDark, critic: "critic-3", ok: true },
        { id: "R3.2", idColor: C.purpleDark, critic: "critic-4", ok: true },
        { id: "R3.3", idColor: C.purpleDark, critic: "critic-5", ok: true },
      ],
    }),
    // Recalled highlight box
    ...rect({
      x: 1094,
      y: 678,
      w: 132,
      h: 40,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.25,
      style: "dashed",
      radius: 5,
    }),
    ...criticBlock({
      x: 1102,
      y: 682,
      rows: [
        { id: "R1.1", idColor: C.blueDark, critic: "critic-6", ok: true },
        { id: "R1.2", idColor: C.blueDark, critic: "critic-7", ok: true },
      ],
    }),
    txt({
      x: 1084,
      y: 724,
      text: "recalled from g1 (skip Once)",
      color: C.blueDark,
      size: 12,
      weight: "bold",
    }),
    // Base grouping bracket
    line({
      points: [
        [1234, 592],
        [1242, 592],
        [1242, 676],
        [1234, 676],
      ],
      color: C.slateLight,
      sw: 1.25,
    }),
    txt({
      x: 1250,
      y: 626,
      text: "base",
      color: C.slateLight,
      size: 12,
    }),
    // Scaling Validation Width vertical arrow
    ...arrow({
      points: [
        [1242, 682],
        [1242, 720],
      ],
      color: C.ochre,
      sw: 1.5,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 1252,
      y: 678,
      text: "Scaling\nValidation\nWidth",
      color: C.ochre,
      size: 11,
      weight: "bold",
    }),
  );

  // Bottom Legend Bar
  elements.push(
    ...rect({
      x: 598,
      y: 706,
      w: 252,
      h: 34,
      stroke: COLOR_PALETTE.gray[2],
      fill: "#fafbfd",
      sw: 1,
      radius: 6,
    }),
    circle({
      cx: 616,
      cy: 723,
      r: 6,
      stroke: C.ink,
      fill: C.slateFill,
      sw: 1.75,
    }),
    txt({ x: 628, y: 715, text: "main commit", color: C.slateMuted, size: 11 }),
    circle({
      cx: 716,
      cy: 723,
      r: 6,
      stroke: C.blueDark,
      fill: C.blueFill,
      sw: 1.75,
    }),
    circle({
      cx: 730,
      cy: 723,
      r: 6,
      stroke: C.greenDark,
      fill: C.greenFill,
      sw: 1.75,
    }),
    circle({
      cx: 744,
      cy: 723,
      r: 6,
      stroke: C.purpleDark,
      fill: C.purpleFill,
      sw: 1.75,
    }),
    txt({
      x: 756,
      y: 715,
      text: "worktree commit",
      color: C.slateMuted,
      size: 11,
    }),
  );

  return {
    elements,
    appState: {
      viewBackgroundColor: C.white,
    },
  };
};
