import {
  FONT_FAMILY,
  ROUNDNESS,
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

/**
 * Original publication-grade top-venue (NeurIPS / ICML / OSDI) sample figure:
 * "Hierarchical Test-Time Compute & Sparse Mixture-of-Experts Decoding"
 *
 * Showcases ResearchDraw's native academic vector engine:
 * - Zero-roughness continuous paths, circular rounded corners, sleek filled arrows
 * - Inter (Regular / SemiBold / Bold / Italic) + JetBrains Mono + Unicode ✓ ✗ →
 * - Harmonious low-saturation Slate / Blue / Green / Purple / Crimson / Ochre palette
 * - Database cylinder, dashed subsystem containers, speculative tree, brackets & legend
 */
export const createSampleAcademicScene = (): {
  elements: NonDeleted<ExcalidrawElement>[];
  appState: { viewBackgroundColor: string };
} => {
  let seq = 0;
  const nextId = (prefix: string) => `rd-demo-${prefix}-${++seq}`;

  const C = {
    ink: "#1a202b",
    slateStroke: "#2d3748",
    slateFill: "#ebf1f7",
    slateMuted: "#5e6d80",
    slateLight: "#8a99ad",
    blueDark: "#2a5b8b",
    blueStroke: "#4a6fa5",
    blueFill: "#e3ecf5",
    greenDark: "#2e7d32",
    greenStroke: "#448059",
    greenFill: "#e2efe6",
    purpleDark: "#5b3d8a",
    purpleStroke: "#6e5299",
    purpleFill: "#ece4f5",
    crimsonDark: "#8c2f2f",
    crimsonStroke: "#a64d4d",
    crimsonFill: "#f7e7e7",
    ochre: "#8b4512",
    ochreLight: "#b06522",
    ochreFill: "#f6eadf",
    white: "#ffffff",
    subtleCard: "#fafbfd",
    dbBody: "#e7ecf5",
    dbTop: "#dbe4f1",
  };

  const withId = <T extends NonDeleted<ExcalidrawElement>>(
    el: T,
    id: string,
  ): T => ({ ...el, id } as T);

  const elements: NonDeleted<ExcalidrawElement>[] = [];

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
    containerId?: string | null;
  }) => {
    const id = nextId("txt");
    const el = withId(
      newTextElement({
        x: opts.x,
        y: opts.y,
        text: opts.text,
        strokeColor: opts.color ?? C.ink,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 1.75,
        roughness: 0,
        fontSize: opts.size ?? 13,
        fontFamily: opts.font ?? FONT_FAMILY.Inter,
        fontWeight: opts.weight,
        fontStyle: opts.style,
        textAlign: opts.align ?? "left",
        verticalAlign: opts.valign ?? VERTICAL_ALIGN.TOP,
        containerId: opts.containerId ?? null,
      }),
      id,
    );
    if (opts.align === "center" && !opts.containerId) {
      return { ...el, x: opts.x - el.width / 2 };
    }
    if (opts.align === "right" && !opts.containerId) {
      return { ...el, x: opts.x - el.width };
    }
    return el;
  };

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
    labelFont?: FontFamily;
    labelWeight?: FontWeight;
    labelStyle?: FontStyle;
  }) => {
    const boxId = nextId("box");
    const labelId = opts.label ? nextId("lbl") : null;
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
        strokeWidth: opts.sw ?? 1.75,
        strokeStyle: opts.style ?? "solid",
        roughness: 0,
        roundness:
          opts.radius === null
            ? null
            : {
                type: ROUNDNESS.ADAPTIVE_RADIUS,
                value: opts.radius ?? 9,
              },
        boundElements: labelId ? [{ id: labelId, type: "text" }] : null,
      }),
      boxId,
    );

    if (!labelId || !opts.label) {
      return [box];
    }

    const label = withId(
      newTextElement({
        x: opts.x + opts.w / 2,
        y: opts.y + opts.h / 2,
        text: opts.label,
        strokeColor: opts.labelColor ?? opts.stroke ?? C.ink,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 1.75,
        roughness: 0,
        fontSize: opts.labelSize ?? 14,
        fontFamily: opts.labelFont ?? FONT_FAMILY.Inter,
        fontWeight: opts.labelWeight ?? "bold",
        fontStyle: opts.labelStyle,
        textAlign: "center",
        verticalAlign: VERTICAL_ALIGN.MIDDLE,
        containerId: boxId,
      }),
      labelId,
    );
    const positionedLabel = {
      ...label,
      x: opts.x + (opts.w - label.width) / 2,
      y: opts.y + (opts.h - label.height) / 2,
    };
    return [box, positionedLabel];
  };

  const circle = (opts: {
    cx: number;
    cy: number;
    r: number;
    stroke: string;
    fill: string;
    sw?: number;
    label?: string;
    labelColor?: string;
    labelSize?: number;
  }) => {
    const id = nextId("node");
    const labelId = opts.label ? nextId("nlbl") : null;
    const ell = withId(
      newElement({
        type: "ellipse",
        x: opts.cx - opts.r,
        y: opts.cy - opts.r,
        width: opts.r * 2,
        height: opts.r * 2,
        strokeColor: opts.stroke,
        backgroundColor: opts.fill,
        fillStyle: "solid",
        strokeWidth: opts.sw ?? 2.25,
        roughness: 0,
        boundElements: labelId ? [{ id: labelId, type: "text" }] : null,
      }),
      id,
    );
    if (!labelId || !opts.label) {
      return [ell];
    }
    const label = withId(
      newTextElement({
        x: opts.cx,
        y: opts.cy,
        text: opts.label,
        strokeColor: opts.labelColor ?? opts.stroke,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 1.75,
        roughness: 0,
        fontSize: opts.labelSize ?? 12,
        fontFamily: FONT_FAMILY.Inter,
        fontWeight: "bold",
        textAlign: "center",
        verticalAlign: VERTICAL_ALIGN.MIDDLE,
        containerId: id,
      }),
      labelId,
    );
    const positionedLabel = {
      ...label,
      x: opts.cx - label.width / 2,
      y: opts.cy - label.height / 2,
    };
    return [ell, positionedLabel];
  };

  const arrow = (opts: {
    points: [number, number][];
    color?: string;
    sw?: number;
    style?: StrokeStyle;
    startHead?: Arrowhead | null;
    endHead?: Arrowhead | null;
    curved?: boolean;
  }) => {
    const [x0, y0] = opts.points[0];
    const relPoints = opts.points.map(([px, py]) =>
      pointFrom<LocalPoint>(px - x0, py - y0),
    );
    const xs = relPoints.map((p) => p[0]);
    const ys = relPoints.map((p) => p[1]);
    return withId(
      newArrowElement({
        type: "arrow",
        x: x0,
        y: y0,
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
        points: relPoints,
        strokeColor: opts.color ?? C.slateStroke,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: opts.sw ?? 1.75,
        strokeStyle: opts.style ?? "solid",
        roughness: 0,
        roundness: opts.curved ? { type: ROUNDNESS.PROPORTIONAL_RADIUS } : null,
        startArrowhead: opts.startHead ?? null,
        endArrowhead: opts.endHead === undefined ? "triangle" : opts.endHead,
      }),
      nextId("arr"),
    );
  };

  const line = (opts: {
    points: [number, number][];
    color?: string;
    sw?: number;
    style?: StrokeStyle;
  }) => {
    const [x0, y0] = opts.points[0];
    const relPoints = opts.points.map(([px, py]) =>
      pointFrom<LocalPoint>(px - x0, py - y0),
    );
    const xs = relPoints.map((p) => p[0]);
    const ys = relPoints.map((p) => p[1]);
    return withId(
      newLinearElement({
        type: "line",
        x: x0,
        y: y0,
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
        points: relPoints,
        strokeColor: opts.color ?? C.slateStroke,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: opts.sw ?? 1.5,
        strokeStyle: opts.style ?? "solid",
        roughness: 0,
        roundness: null,
      }),
      nextId("ln"),
    );
  };

  const cylinder = (opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
  }) => {
    const capH = 16;
    const bodyTop = opts.y + capH / 2;
    const bodyH = opts.h - capH;
    return [
      withId(
        newElement({
          type: "ellipse",
          x: opts.x,
          y: opts.y + opts.h - capH,
          width: opts.w,
          height: capH,
          strokeColor: C.slateStroke,
          backgroundColor: C.dbBody,
          fillStyle: "solid",
          strokeWidth: 1.75,
          roughness: 0,
        }),
        nextId("db-bot"),
      ),
      withId(
        newElement({
          type: "rectangle",
          x: opts.x,
          y: bodyTop,
          width: opts.w,
          height: bodyH,
          strokeColor: "transparent",
          backgroundColor: C.dbBody,
          fillStyle: "solid",
          strokeWidth: 1,
          roughness: 0,
          roundness: null,
        }),
        nextId("db-body"),
      ),
      line({
        points: [
          [opts.x, bodyTop],
          [opts.x, bodyTop + bodyH],
        ],
        color: C.slateStroke,
        sw: 1.75,
      }),
      line({
        points: [
          [opts.x + opts.w, bodyTop],
          [opts.x + opts.w, bodyTop + bodyH],
        ],
        color: C.slateStroke,
        sw: 1.75,
      }),
      withId(
        newElement({
          type: "ellipse",
          x: opts.x,
          y: opts.y,
          width: opts.w,
          height: capH,
          strokeColor: C.slateStroke,
          backgroundColor: C.dbTop,
          fillStyle: "solid",
          strokeWidth: 1.75,
          roughness: 0,
        }),
        nextId("db-top"),
      ),
      txt({
        x: opts.x + opts.w / 2,
        y: bodyTop + bodyH / 2 - 4,
        text: opts.label,
        color: C.ink,
        size: 14,
        weight: "bold",
        align: "center",
      }),
    ];
  };

  // =========================================================================
  // PANEL (a) — Top Banner: Hierarchical Test-Time Compute Scaling
  // =========================================================================
  elements.push(
    arrow({
      points: [
        [24, 24],
        [496, 24],
      ],
      color: C.ochre,
      sw: 1.75,
      startHead: "triangle",
      endHead: null,
    }),
    txt({
      x: 680,
      y: 13,
      text: "Hierarchical Test-Time Compute Scaling",
      color: C.ochre,
      size: 16,
      weight: "bold",
      align: "center",
    }),
    arrow({
      points: [
        [864, 24],
        [1336, 24],
      ],
      color: C.ochre,
      sw: 1.75,
      startHead: null,
      endHead: "triangle",
    }),
    txt({
      x: 24,
      y: 40,
      text: "(a) Multi-Stage Adaptive Refinement",
      color: C.slateStroke,
      size: 13,
      weight: "bold",
    }),
  );

  // Stage blocks across top pipeline
  const stages = [
    {
      x: 36,
      w: 152,
      title: "Input Prompt x",
      label: "Embed + RoPE",
      stroke: C.slateStroke,
      fill: C.slateFill,
      titleColor: C.ink,
      labelColor: C.slateStroke,
    },
    {
      x: 266,
      w: 158,
      title: "Stage 1 (Coarse)",
      label: "Draft Plan h₁",
      stroke: C.slateStroke,
      fill: C.slateFill,
      titleColor: C.ink,
      labelColor: C.slateStroke,
    },
    {
      x: 598,
      w: 176,
      title: "Stage t (Refinement)",
      label: "Sparse MoE + Tree",
      stroke: C.blueDark,
      fill: C.blueFill,
      titleColor: C.blueDark,
      labelColor: C.blueDark,
    },
    {
      x: 866,
      w: 164,
      title: "Stage t+1 (Verify)",
      label: "Cross-Check hₜ₊₁",
      stroke: C.greenStroke,
      fill: C.greenFill,
      titleColor: C.greenDark,
      labelColor: C.greenDark,
    },
    {
      x: 1126,
      w: 156,
      title: "Final Output ŷ",
      label: "Verified Answer",
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      titleColor: C.purpleDark,
      labelColor: C.purpleDark,
    },
  ];

  for (const s of stages) {
    elements.push(
      txt({
        x: s.x + s.w / 2,
        y: 86,
        text: s.title,
        color: s.titleColor,
        size: 13,
        weight: "bold",
        align: "center",
      }),
      ...rect({
        x: s.x,
        y: 108,
        w: s.w,
        h: 44,
        stroke: s.stroke,
        fill: s.fill,
        sw: 1.75,
        radius: 9,
        label: s.label,
        labelColor: s.labelColor,
        labelSize: 13,
        labelWeight: "semibold",
      }),
    );
  }

  // Horizontal connecting arrows between stages
  elements.push(
    arrow({
      points: [
        [190, 130],
        [262, 130],
      ],
      color: C.slateStroke,
    }),
    arrow({
      points: [
        [426, 130],
        [494, 130],
      ],
      color: C.slateStroke,
    }),
    txt({
      x: 516,
      y: 118,
      text: "• • •",
      color: C.slateStroke,
      size: 16,
      weight: "bold",
      align: "center",
    }),
    arrow({
      points: [
        [538, 130],
        [594, 130],
      ],
      color: C.slateStroke,
    }),
    arrow({
      points: [
        [776, 130],
        [862, 130],
      ],
      color: C.slateStroke,
    }),
    arrow({
      points: [
        [1032, 130],
        [1122, 130],
      ],
      color: C.slateStroke,
    }),
  );

  // Curved Meta-Controller routing arcs above top strip
  const controllerArcs = [
    { x: 246, labelX: 256, targetX: 262, label: "router" },
    { x: 454, labelX: 438, targetX: 486, label: "controller" },
    { x: 814, labelX: 798, targetX: 852, label: "controller" },
    { x: 1074, labelX: 1058, targetX: 1114, label: "early-exit" },
  ];

  for (const arc of controllerArcs) {
    elements.push(
      txt({
        x: arc.labelX,
        y: 56,
        text: arc.label,
        color: C.ochreLight,
        size: 12,
        weight: "bold",
        align: "center",
      }),
      arrow({
        points: [
          [arc.x - 10, 76],
          [arc.x - 2, 112],
          [arc.targetX, 124],
        ],
        color: C.slateStroke,
        sw: 1.4,
        curved: true,
      }),
    );
  }

  elements.push(
    txt({
      x: 472,
      y: 74,
      text: "BUDGET_GATE",
      color: C.ink,
      size: 10,
      weight: "bold",
    }),
    txt({
      x: 472,
      y: 88,
      text: "query vector store\nupdate KV budget",
      color: C.slateMuted,
      size: 10,
    }),
  );

  // Zoom-in callout lines from Stage t into expanded detail frame
  elements.push(
    line({
      points: [
        [636, 154],
        [560, 184],
      ],
      color: C.blueStroke,
      sw: 1.25,
      style: "dashed",
    }),
    line({
      points: [
        [736, 154],
        [812, 184],
      ],
      color: C.blueStroke,
      sw: 1.25,
      style: "dashed",
    }),
    arrow({
      points: [
        [686, 154],
        [686, 181],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
  );

  // =========================================================================
  // MAIN OUTER ROUNDED FRAME
  // =========================================================================
  elements.push(
    ...rect({
      x: 24,
      y: 184,
      w: 1312,
      h: 572,
      stroke: C.slateStroke,
      fill: C.white,
      sw: 1.75,
      radius: 14,
    }),
    txt({
      x: 44,
      y: 198,
      text: "(b) Sparse Mixture-of-Experts & Memory Routing",
      color: C.ink,
      size: 15,
      weight: "bold",
    }),
    txt({
      x: 794,
      y: 198,
      text: "(c) Speculative Tree Decoding & Verifier Ensemble",
      color: C.ink,
      size: 15,
      weight: "bold",
    }),
  );

  // =========================================================================
  // PANEL (b) — Left: Sparse MoE & Cross-Modal Routing
  // =========================================================================
  elements.push(
    ...rect({
      x: 42,
      y: 226,
      w: 556,
      h: 454,
      stroke: C.slateStroke,
      fill: C.white,
      sw: 1.5,
      style: "dashed",
      radius: 10,
    }),
  );

  // Top input cards inside Panel (b)
  elements.push(
    txt({
      x: 154,
      y: 238,
      text: "input_stream",
      color: C.ink,
      size: 12,
      weight: "bold",
      align: "center",
    }),
    ...rect({
      x: 62,
      y: 258,
      w: 186,
      h: 64,
      stroke: C.slateStroke,
      fill: C.slateFill,
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 76,
      y: 268,
      text: "X₀\nP₀",
      color: C.ink,
      size: 12,
      weight: "bold",
    }),
    txt({
      x: 108,
      y: 268,
      text: "Token Embeddings\nRotary Position (RoPE)",
      color: C.slateStroke,
      size: 12,
    }),
    txt({
      x: 448,
      y: 238,
      text: "retrieved_context",
      color: C.blueDark,
      size: 12,
      weight: "bold",
      align: "center",
    }),
    ...rect({
      x: 344,
      y: 258,
      w: 226,
      h: 64,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.5,
      radius: 8,
    }),
    txt({
      x: 358,
      y: 268,
      text: "K₁\nV₁",
      color: C.blueDark,
      size: 12,
      weight: "bold",
    }),
    txt({
      x: 388,
      y: 268,
      text: "Top-k Context Keys\nDense Memory Values",
      color: C.ink,
      size: 12,
    }),
  );

  // Central Gating Network Node
  elements.push(
    arrow({
      points: [
        [204, 324],
        [264, 358],
      ],
      color: C.slateStroke,
      sw: 1.5,
    }),
    arrow({
      points: [
        [410, 324],
        [356, 358],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
    ...rect({
      x: 224,
      y: 358,
      w: 176,
      h: 42,
      stroke: C.blueDark,
      fill: C.blueFill,
      sw: 1.75,
      radius: 8,
      label: "Top-k Router  g(x)",
      labelColor: C.blueDark,
      labelSize: 13,
      labelWeight: "bold",
    }),
  );

  // 4 Semantic Expert Cards in a clean zero-crossing horizontal row!
  const expertCards = [
    {
      x: 56,
      y: 444,
      w: 124,
      h: 124,
      title: "Expert E1",
      sub: "Vision & Layout",
      rows: "Cross-Attn\nPatch MLP",
      badge: "w₁ = 0.44",
      stroke: C.blueStroke,
      fill: C.blueFill,
      titleColor: C.blueDark,
      style: "solid" as StrokeStyle,
      from: [248, 400] as [number, number],
      to: [118, 442] as [number, number],
    },
    {
      x: 192,
      y: 444,
      w: 124,
      h: 124,
      title: "Expert E2",
      sub: "Symbolic Math",
      rows: "AST Encoder\nProof Head",
      badge: "w₂ = 0.36",
      stroke: C.greenStroke,
      fill: C.greenFill,
      titleColor: C.greenDark,
      style: "solid" as StrokeStyle,
      from: [288, 400] as [number, number],
      to: [254, 442] as [number, number],
    },
    {
      x: 328,
      y: 444,
      w: 124,
      h: 124,
      title: "Expert E3",
      sub: "Code & Logic",
      rows: "Control Flow\nType Graph",
      badge: "w₃ = 0.20",
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      titleColor: C.purpleDark,
      style: "solid" as StrokeStyle,
      from: [336, 400] as [number, number],
      to: [390, 442] as [number, number],
    },
    {
      x: 464,
      y: 444,
      w: 120,
      h: 124,
      title: "Expert E4",
      sub: "Pruned (Off)",
      rows: "below top-k\nthreshold τ",
      badge: "w₄ = 0.00",
      stroke: C.crimsonStroke,
      fill: C.crimsonFill,
      titleColor: C.crimsonDark,
      style: "dashed" as StrokeStyle,
      from: [376, 400] as [number, number],
      to: [524, 442] as [number, number],
    },
  ];

  for (const card of expertCards) {
    elements.push(
      arrow({
        points: [card.from, card.to],
        color: card.titleColor,
        sw: card.style === "dashed" ? 1.25 : 1.6,
        style: card.style,
      }),
      ...rect({
        x: card.x,
        y: card.y,
        w: card.w,
        h: card.h,
        stroke: card.stroke,
        fill: card.fill,
        sw: 1.5,
        style: card.style,
        radius: 8,
      }),
      txt({
        x: card.x + card.w / 2,
        y: card.y + 10,
        text: card.title,
        color: card.titleColor,
        size: 12,
        weight: "bold",
        align: "center",
      }),
      txt({
        x: card.x + card.w / 2,
        y: card.y + 27,
        text: card.sub,
        color: card.titleColor,
        size: 11,
        weight: "semibold",
        align: "center",
      }),
      txt({
        x: card.x + card.w / 2,
        y: card.y + 52,
        text: card.rows,
        color: card.style === "dashed" ? C.slateMuted : C.ink,
        size: 11,
        style: card.style === "dashed" ? "italic" : "normal",
        align: "center",
      }),
      txt({
        x: card.x + card.w / 2,
        y: card.y + card.h - 22,
        text: card.badge,
        color: card.titleColor,
        size: 11,
        font: FONT_FAMILY["JetBrains Mono"],
        weight: "semibold",
        align: "center",
      }),
    );
  }

  // Weighted Fusion & RMSNorm at bottom of Panel (b) — clean converging arrows!
  elements.push(
    arrow({
      points: [
        [118, 570],
        [244, 618],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
    arrow({
      points: [
        [254, 570],
        [292, 618],
      ],
      color: C.greenDark,
      sw: 1.5,
    }),
    arrow({
      points: [
        [390, 570],
        [346, 618],
      ],
      color: C.purpleDark,
      sw: 1.5,
    }),
    ...rect({
      x: 196,
      y: 620,
      w: 236,
      h: 40,
      stroke: C.slateStroke,
      fill: C.slateFill,
      sw: 1.75,
      radius: 8,
      label: "Weighted Fusion + RMSNorm",
      labelColor: C.ink,
      labelSize: 13,
      labelWeight: "bold",
    }),
  );

  // Bottom-left Memory Cylinder & Embedding Trajectory
  elements.push(
    txt({
      x: 64,
      y: 710,
      text: "KV & Embedding Index",
      color: C.ink,
      size: 13,
      weight: "bold",
    }),
    arrow({
      points: [
        [244, 718],
        [372, 718],
      ],
      color: C.slateMuted,
      sw: 1.6,
      style: "dashed",
    }),
    ...cylinder({
      x: 382,
      y: 690,
      w: 158,
      h: 54,
      label: "Vector Store",
    }),
  );

  // =========================================================================
  // BRIDGE: Panel (b) -> Panel (c)
  // =========================================================================
  elements.push(
    arrow({
      points: [
        [600, 398],
        [726, 398],
      ],
      color: C.slateStroke,
      sw: 1.75,
    }),
    txt({
      x: 662,
      y: 378,
      text: "Latent State hₜ",
      color: C.ink,
      size: 12,
      weight: "bold",
      align: "center",
    }),
    // Feedback arrow from Panel (c) back to Panel (b) on reject/re-route
    arrow({
      points: [
        [724, 496],
        [602, 496],
      ],
      color: C.slateLight,
      sw: 1.5,
      style: "dashed",
    }),
    txt({
      x: 662,
      y: 462,
      text: "LOW_CONF",
      color: C.ink,
      size: 11,
      weight: "bold",
      align: "center",
    }),
    txt({
      x: 662,
      y: 476,
      text: "re-route experts",
      color: C.slateMuted,
      size: 11,
      align: "center",
    }),
    arrow({
      points: [
        [616, 518],
        [708, 518],
      ],
      color: C.ochre,
      sw: 1.5,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 662,
      y: 526,
      text: "Routing\nDepth",
      color: C.ochre,
      size: 11,
      weight: "bold",
      align: "center",
    }),
  );

  // =========================================================================
  // PANEL (c) — Right: Speculative Tree Decoding & Verifier Ensemble
  // =========================================================================
  // Speculative Horizon dimension bar across top of Panel (c)
  elements.push(
    arrow({
      points: [
        [740, 240],
        [1054, 240],
      ],
      color: C.ochre,
      sw: 1.6,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 897,
      y: 222,
      text: "Speculative Horizon (L = 3)",
      color: C.ochre,
      size: 12,
      weight: "bold",
      align: "center",
    }),
  );

  // Root latent state node
  const rootX = 750;
  const rootY = 398;
  elements.push(
    ...circle({
      cx: rootX,
      cy: rootY,
      r: 18,
      stroke: C.slateStroke,
      fill: C.slateFill,
      sw: 2.25,
      label: "hₜ",
      labelColor: C.ink,
      labelSize: 13,
    }),
  );

  // Helper for verifier check rows
  const verifyBlock = (opts: {
    x: number;
    y: number;
    rows: { id: string; idColor: string; name: string; ok: boolean }[];
  }) => {
    const out: NonDeleted<ExcalidrawElement>[] = [];
    const rowH = 19;
    opts.rows.forEach((row, idx) => {
      const ry = opts.y + idx * rowH;
      out.push(
        txt({
          x: opts.x,
          y: ry,
          text: row.id,
          color: row.idColor,
          size: 11,
          weight: "bold",
        }),
        txt({
          x: opts.x + 34,
          y: ry,
          text: row.name,
          color: C.ochreLight,
          size: 11,
          weight: "semibold",
        }),
        txt({
          x: opts.x + 114,
          y: ry - 1,
          text: row.ok ? "✓" : "✗",
          color: row.ok ? C.greenDark : C.crimsonDark,
          size: 13,
          weight: "bold",
        }),
      );
    });
    return out;
  };

  // --- Branch 1 (Top, Blue): Draft Beam A — rejected on consistency, resampled ---
  const b1Y = 304;
  elements.push(
    arrow({
      points: [
        [rootX + 12, rootY - 14],
        [794, 326],
        [828, b1Y],
      ],
      color: C.blueDark,
      sw: 2,
      curved: true,
    }),
    ...circle({
      cx: 846,
      cy: b1Y,
      r: 14,
      stroke: C.blueDark,
      fill: C.blueFill,
      label: "a₁",
      labelColor: C.blueDark,
    }),
    arrow({
      points: [
        [862, b1Y],
        [914, b1Y],
      ],
      color: C.blueDark,
      sw: 1.75,
    }),
    ...circle({
      cx: 932,
      cy: b1Y,
      r: 14,
      stroke: C.blueDark,
      fill: C.blueFill,
      label: "a₂",
      labelColor: C.blueDark,
    }),
    txt({
      x: 846,
      y: b1Y - 34,
      text: "Beam A (rejected)",
      color: C.blueDark,
      size: 11,
      weight: "bold",
    }),
    ...rect({
      x: 966,
      y: b1Y - 12,
      w: 94,
      h: 24,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.25,
      radius: 5,
      label: "log p = -0.21",
      labelColor: C.ink,
      labelSize: 10,
      labelFont: FONT_FAMILY["JetBrains Mono"],
      labelWeight: "semibold",
    }),
    arrow({
      points: [
        [1062, b1Y],
        [1112, b1Y],
      ],
      color: C.blueDark,
      sw: 1.5,
    }),
    txt({
      x: 1086,
      y: b1Y - 18,
      text: "reject ✗",
      color: C.crimsonDark,
      size: 11,
      weight: "bold",
      align: "center",
    }),
    ...verifyBlock({
      x: 1122,
      y: 266,
      rows: [
        { id: "V1", idColor: C.ink, name: "syntax", ok: true },
        { id: "V2", idColor: C.blueDark, name: "grounding", ok: true },
        { id: "V3", idColor: C.blueDark, name: "consistency", ok: false },
        { id: "V4", idColor: C.blueDark, name: "unit-check", ok: false },
      ],
    }),
  );

  // --- Branch 2 (Middle, Green): Draft Beam B — ALL PASS & ACCEPTED ---
  const b2Y = 420;
  elements.push(
    arrow({
      points: [
        [rootX + 18, rootY + 4],
        [828, b2Y],
      ],
      color: C.greenStroke,
      sw: 2.25,
    }),
    ...circle({
      cx: 846,
      cy: b2Y,
      r: 14,
      stroke: C.greenDark,
      fill: C.greenFill,
      label: "b₁",
      labelColor: C.greenDark,
    }),
    arrow({
      points: [
        [862, b2Y],
        [902, b2Y],
      ],
      color: C.greenStroke,
      sw: 2,
    }),
    ...circle({
      cx: 920,
      cy: b2Y,
      r: 14,
      stroke: C.greenDark,
      fill: C.greenFill,
      label: "b₂",
      labelColor: C.greenDark,
    }),
    arrow({
      points: [
        [936, b2Y],
        [976, b2Y],
      ],
      color: C.greenStroke,
      sw: 2,
    }),
    ...circle({
      cx: 994,
      cy: b2Y,
      r: 14,
      stroke: C.greenDark,
      fill: C.greenFill,
      label: "b₃",
      labelColor: C.greenDark,
    }),
    txt({
      x: 846,
      y: b2Y - 34,
      text: "Beam B (accepted ✓)",
      color: C.greenDark,
      size: 11,
      weight: "bold",
    }),
    ...rect({
      x: 874,
      y: b2Y + 22,
      w: 110,
      h: 22,
      stroke: C.greenStroke,
      fill: C.greenFill,
      sw: 1.25,
      radius: 5,
      label: "+kv[1:64]  -0.06",
      labelColor: C.ink,
      labelSize: 10,
      labelFont: FONT_FAMILY["JetBrains Mono"],
      labelWeight: "semibold",
    }),
    arrow({
      points: [
        [1010, b2Y],
        [1112, b2Y],
      ],
      color: C.greenDark,
      sw: 1.75,
    }),
    txt({
      x: 1062,
      y: b2Y - 18,
      text: "accept ✓",
      color: C.greenDark,
      size: 12,
      weight: "bold",
      align: "center",
    }),
    ...verifyBlock({
      x: 1122,
      y: 382,
      rows: [
        { id: "V1", idColor: C.ink, name: "syntax", ok: true },
        { id: "V2", idColor: C.greenDark, name: "grounding", ok: true },
        { id: "V3", idColor: C.greenDark, name: "consistency", ok: true },
        { id: "V4", idColor: C.greenDark, name: "unit-check", ok: true },
      ],
    }),
  );

  // --- Branch 3 (Bottom, Purple): Draft Beam C — KV-Prefix Reuse ---
  const b3Y = 560;
  elements.push(
    arrow({
      points: [
        [rootX + 10, rootY + 16],
        [784, 514],
        [828, b3Y],
      ],
      color: C.purpleStroke,
      sw: 2,
      curved: true,
    }),
    ...circle({
      cx: 846,
      cy: b3Y,
      r: 14,
      stroke: C.purpleDark,
      fill: C.purpleFill,
      label: "c₁",
      labelColor: C.purpleDark,
    }),
    arrow({
      points: [
        [862, b3Y],
        [914, b3Y],
      ],
      color: C.purpleStroke,
      sw: 1.75,
    }),
    ...circle({
      cx: 932,
      cy: b3Y,
      r: 14,
      stroke: C.purpleDark,
      fill: C.purpleFill,
      label: "c₂",
      labelColor: C.purpleDark,
    }),
    txt({
      x: 846,
      y: b3Y + 22,
      text: "Beam C (KV-shared)",
      color: C.purpleDark,
      size: 11,
      weight: "bold",
    }),
    ...rect({
      x: 966,
      y: b3Y - 12,
      w: 98,
      h: 24,
      stroke: C.purpleStroke,
      fill: C.purpleFill,
      sw: 1.25,
      radius: 5,
      label: "~kv[1:32] -0.11",
      labelColor: C.ink,
      labelSize: 10,
      labelFont: FONT_FAMILY["JetBrains Mono"],
      labelWeight: "semibold",
    }),
    arrow({
      points: [
        [1066, b3Y],
        [1112, b3Y],
      ],
      color: C.purpleDark,
      sw: 1.5,
    }),
    txt({
      x: 1088,
      y: b3Y - 18,
      text: "verify ✓",
      color: C.purpleDark,
      size: 11,
      weight: "bold",
      align: "center",
    }),
    ...verifyBlock({
      x: 1122,
      y: 518,
      rows: [
        { id: "V1", idColor: C.ink, name: "syntax", ok: true },
        { id: "V2", idColor: C.purpleDark, name: "grounding", ok: true },
        { id: "V3", idColor: C.purpleDark, name: "consistency", ok: true },
      ],
    }),
    // Cached verifier highlight box
    ...rect({
      x: 1114,
      y: 578,
      w: 140,
      h: 42,
      stroke: C.blueStroke,
      fill: C.blueFill,
      sw: 1.25,
      style: "dashed",
      radius: 6,
    }),
    ...verifyBlock({
      x: 1122,
      y: 582,
      rows: [
        { id: "C1", idColor: C.blueDark, name: "prefix-hit", ok: true },
        { id: "C2", idColor: C.blueDark, name: "reward-prm", ok: true },
      ],
    }),
    txt({
      x: 1184,
      y: 626,
      text: "reused from Beam B cache",
      color: C.blueDark,
      size: 11,
      weight: "bold",
      align: "center",
    }),
  );

  // Curved Purple Dashed Attribution Arrow: KV-Prefix Sharing from c₁/badge -> b₂ KV badge!
  elements.push(
    arrow({
      points: [
        [1014, 546],
        [1032, 496],
        [988, 446],
      ],
      color: C.purpleDark,
      sw: 1.6,
      style: "dashed",
      curved: true,
    }),
    txt({
      x: 1038,
      y: 478,
      text: "KV-Prefix\nSharing",
      color: C.purpleDark,
      size: 11,
      weight: "bold",
    }),
    txt({
      x: 1038,
      y: 508,
      text: "→ zero recompute",
      color: C.slateMuted,
      size: 10,
      style: "italic",
    }),
  );

  // Right-side Grouping Bracket & Vertical Verifier Width Span (generous inner margin!)
  elements.push(
    line({
      points: [
        [1258, 384],
        [1268, 384],
        [1268, 456],
        [1258, 456],
      ],
      color: C.slateLight,
      sw: 1.25,
    }),
    txt({
      x: 1274,
      y: 412,
      text: "core",
      color: C.slateMuted,
      size: 11,
    }),
    arrow({
      points: [
        [1270, 518],
        [1270, 622],
      ],
      color: C.ochre,
      sw: 1.5,
      startHead: "triangle",
      endHead: "triangle",
    }),
    txt({
      x: 1276,
      y: 548,
      text: "Verifier\nEnsemble\nWidth",
      color: C.ochre,
      size: 10,
      weight: "bold",
    }),
  );

  // Bottom Legend Bar inside Panel (c)
  elements.push(
    ...rect({
      x: 616,
      y: 696,
      w: 696,
      h: 40,
      stroke: "#d3dce6",
      fill: C.subtleCard,
      sw: 1,
      radius: 7,
    }),
    ...circle({
      cx: 640,
      cy: 716,
      r: 6,
      stroke: C.slateStroke,
      fill: C.slateFill,
      sw: 1.75,
    }),
    txt({
      x: 654,
      y: 708,
      text: "latent state",
      color: C.slateMuted,
      size: 12,
    }),
    ...circle({
      cx: 752,
      cy: 716,
      r: 6,
      stroke: C.blueDark,
      fill: C.blueFill,
      sw: 1.75,
    }),
    ...circle({
      cx: 767,
      cy: 716,
      r: 6,
      stroke: C.greenDark,
      fill: C.greenFill,
      sw: 1.75,
    }),
    ...circle({
      cx: 782,
      cy: 716,
      r: 6,
      stroke: C.purpleDark,
      fill: C.purpleFill,
      sw: 1.75,
    }),
    txt({
      x: 796,
      y: 708,
      text: "speculative draft beams",
      color: C.slateMuted,
      size: 12,
    }),
    arrow({
      points: [
        [960, 716],
        [1002, 716],
      ],
      color: C.purpleDark,
      sw: 1.5,
      style: "dashed",
    }),
    txt({
      x: 1012,
      y: 708,
      text: "KV-prefix reuse",
      color: C.slateMuted,
      size: 12,
    }),
    txt({
      x: 1132,
      y: 708,
      text: "✓ pass   ✗ resample",
      color: C.greenDark,
      size: 12,
      weight: "semibold",
    }),
  );

  return {
    elements,
    appState: { viewBackgroundColor: C.white },
  };
};
