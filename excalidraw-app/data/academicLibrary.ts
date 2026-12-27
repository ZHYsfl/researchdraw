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
  ExcalidrawElement,
  NonDeleted,
  VerticalAlign,
} from "@excalidraw/element/types";
import type { LibraryItem } from "@excalidraw/excalidraw/types";

const R_ROUND = { type: ROUNDNESS.ADAPTIVE_RADIUS };

const withId = <T extends NonDeleted<ExcalidrawElement>>(
  el: T,
  id: string,
): T => ({ ...el, id } as T);

const mkBox = (opts: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  strokeColor: string;
  backgroundColor: string;
  strokeWidth?: number;
  strokeStyle?: StrokeStyle;
  roundness?: { type: typeof ROUNDNESS.ADAPTIVE_RADIUS; value?: number } | null;
  groupIds?: string[];
  boundTextId?: string;
}) =>
  withId(
    newElement({
      type: "rectangle",
      x: opts.x,
      y: opts.y,
      width: opts.width,
      height: opts.height,
      strokeColor: opts.strokeColor,
      backgroundColor: opts.backgroundColor,
      fillStyle: "solid",
      strokeWidth: opts.strokeWidth ?? STROKE_WIDTH.medium,
      strokeStyle: opts.strokeStyle ?? "solid",
      roughness: 0,
      roundness: opts.roundness === undefined ? R_ROUND : opts.roundness,
      groupIds: opts.groupIds ?? [],
      boundElements: opts.boundTextId
        ? [{ id: opts.boundTextId, type: "text" }]
        : null,
    }),
    opts.id,
  );

const mkText = (opts: {
  id: string;
  x: number;
  y: number;
  text: string;
  strokeColor: string;
  fontSize?: number;
  fontFamily?: FontFamily;
  fontWeight?: FontWeight;
  fontStyle?: FontStyle;
  textAlign?: "left" | "center" | "right";
  verticalAlign?: VerticalAlign;
  containerId?: string | null;
  groupIds?: string[];
}) =>
  withId(
    newTextElement({
      x: opts.x,
      y: opts.y,
      text: opts.text,
      strokeColor: opts.strokeColor,
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      fontSize: opts.fontSize ?? 15,
      fontFamily: opts.fontFamily ?? FONT_FAMILY.Inter,
      fontWeight: opts.fontWeight,
      fontStyle: opts.fontStyle,
      textAlign: opts.textAlign ?? "left",
      verticalAlign: opts.verticalAlign ?? VERTICAL_ALIGN.TOP,
      containerId: opts.containerId ?? null,
      groupIds: opts.groupIds ?? [],
    }),
    opts.id,
  );

const mkNodeWithLabel = (opts: {
  prefix: string;
  width: number;
  height: number;
  label: string;
  strokeColor: string;
  backgroundColor: string;
  textColor: string;
  fontSize?: number;
  fontFamily?: FontFamily;
  fontWeight?: FontWeight;
  roundnessValue?: number;
}): NonDeleted<ExcalidrawElement>[] => {
  const boxId = `${opts.prefix}-box`;
  const txtId = `${opts.prefix}-txt`;
  const box = mkBox({
    id: boxId,
    x: 0,
    y: 0,
    width: opts.width,
    height: opts.height,
    strokeColor: opts.strokeColor,
    backgroundColor: opts.backgroundColor,
    roundness:
      opts.roundnessValue !== undefined
        ? { type: ROUNDNESS.ADAPTIVE_RADIUS, value: opts.roundnessValue }
        : R_ROUND,
    boundTextId: txtId,
  });
  const txt = mkText({
    id: txtId,
    x: opts.width / 2,
    y: opts.height / 2,
    text: opts.label,
    strokeColor: opts.textColor,
    fontSize: opts.fontSize ?? 15,
    fontFamily: opts.fontFamily ?? FONT_FAMILY.Inter,
    fontWeight: opts.fontWeight ?? "bold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    containerId: boxId,
  });
  return [box, txt];
};

const mkDatabaseCylinder = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-db-group";
  const w = 150;
  const h = 58;
  const capH = 18;
  const bodyTop = capH / 2;
  const bodyH = h - capH;

  const bottomCap = withId(
    newElement({
      type: "ellipse",
      x: 0,
      y: h - capH,
      width: w,
      height: capH,
      strokeColor: COLOR_PALETTE.gray[4],
      backgroundColor: "#e7ecf5",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-db-bottom",
  );

  const bodyFill = withId(
    newElement({
      type: "rectangle",
      x: 0,
      y: bodyTop,
      width: w,
      height: bodyH,
      strokeColor: "transparent",
      backgroundColor: "#e7ecf5",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.thin,
      roughness: 0,
      roundness: null,
      groupIds: [gid],
    }),
    "rd-lib-db-body",
  );

  const leftWall = withId(
    newLinearElement({
      type: "line",
      x: 0,
      y: bodyTop,
      width: 0,
      height: bodyH,
      points: [pointFrom<LocalPoint>(0, 0), pointFrom<LocalPoint>(0, bodyH)],
      strokeColor: COLOR_PALETTE.gray[4],
      backgroundColor: "transparent",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      roundness: null,
      groupIds: [gid],
    }),
    "rd-lib-db-left",
  );

  const rightWall = withId(
    newLinearElement({
      type: "line",
      x: w,
      y: bodyTop,
      width: 0,
      height: bodyH,
      points: [pointFrom<LocalPoint>(0, 0), pointFrom<LocalPoint>(0, bodyH)],
      strokeColor: COLOR_PALETTE.gray[4],
      backgroundColor: "transparent",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      roundness: null,
      groupIds: [gid],
    }),
    "rd-lib-db-right",
  );

  const topCap = withId(
    newElement({
      type: "ellipse",
      x: 0,
      y: 0,
      width: w,
      height: capH,
      strokeColor: COLOR_PALETTE.gray[4],
      backgroundColor: "#dbe4f1",
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-db-top",
  );

  const label = mkText({
    id: "rd-lib-db-label",
    x: w / 2,
    y: bodyTop + bodyH / 2 + 4,
    text: "Vector Store",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    groupIds: [gid],
  });

  return [bottomCap, bodyFill, leftWall, rightWall, topCap, label];
};

const mkDimensionArrow = (): NonDeleted<ExcalidrawElement>[] => {
  const arrowId = "rd-lib-dim-arrow";
  const txtId = "rd-lib-dim-txt";
  const arrow = withId(
    newArrowElement({
      type: "arrow",
      x: 0,
      y: 12,
      width: 280,
      height: 0,
      points: [pointFrom<LocalPoint>(0, 0), pointFrom<LocalPoint>(280, 0)],
      strokeColor: COLOR_PALETTE.orange[4],
      backgroundColor: "transparent",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      roundness: null,
      startArrowhead: "triangle",
      endArrowhead: "triangle",
      boundElements: [{ id: txtId, type: "text" }],
    }),
    arrowId,
  );
  const txt = mkText({
    id: txtId,
    x: 140,
    y: 12,
    text: "Inference Scaling",
    strokeColor: COLOR_PALETTE.orange[4],
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    containerId: arrowId,
  });
  return [arrow, txt];
};

const mkPaperSectionCard = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-section-card";
  const card = mkBox({
    id: "rd-lib-card-box",
    x: 0,
    y: 0,
    width: 340,
    height: 180,
    strokeColor: COLOR_PALETTE.gray[4],
    backgroundColor: COLOR_PALETTE.white,
    strokeWidth: STROKE_WIDTH.medium,
    groupIds: [gid],
  });
  const title = mkText({
    id: "rd-lib-card-title",
    x: 16,
    y: 12,
    text: "(a) System Overview",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 16,
    fontWeight: "bold",
    groupIds: [gid],
  });
  return [card, title];
};

const mkDashedSubsystemBox = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-dashed-box";
  const box = mkBox({
    id: "rd-lib-dashed-rect",
    x: 0,
    y: 0,
    width: 280,
    height: 160,
    strokeColor: "#465469",
    backgroundColor: "transparent",
    strokeWidth: STROKE_WIDTH.medium,
    strokeStyle: "dashed",
    groupIds: [gid],
  });
  const title = mkText({
    id: "rd-lib-dashed-title",
    x: 14,
    y: 10,
    text: "(b) Routing & Memory",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 14,
    fontWeight: "bold",
    groupIds: [gid],
  });
  return [box, title];
};

const mkRubricCard = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-rubric-card";
  const box = mkBox({
    id: "rd-lib-rubric-box",
    x: 0,
    y: 0,
    width: 196,
    height: 108,
    strokeColor: COLOR_PALETTE.blue[3],
    backgroundColor: COLOR_PALETTE.blue[1],
    strokeWidth: STROKE_WIDTH.medium,
    groupIds: [gid],
  });
  const ids = mkText({
    id: "rd-lib-rubric-ids",
    x: 14,
    y: 12,
    text: "E1\nE2\nE3\nE4",
    strokeColor: COLOR_PALETTE.blue[4],
    fontSize: 13,
    fontWeight: "bold",
    groupIds: [gid],
  });
  const labels = mkText({
    id: "rd-lib-rubric-labels",
    x: 52,
    y: 12,
    text: "Cross-Attn\nSparse FFN\nLayerNorm\nGate Fusion",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 13,
    groupIds: [gid],
  });
  return [box, ids, labels];
};

const mkBracket = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-bracket";
  const line = withId(
    newLinearElement({
      type: "line",
      x: 0,
      y: 0,
      width: 10,
      height: 92,
      points: [
        pointFrom<LocalPoint>(0, 0),
        pointFrom<LocalPoint>(10, 0),
        pointFrom<LocalPoint>(10, 92),
        pointFrom<LocalPoint>(0, 92),
      ],
      strokeColor: COLOR_PALETTE.gray[3],
      backgroundColor: "transparent",
      strokeWidth: STROKE_WIDTH.thin,
      roughness: 0,
      roundness: null,
      groupIds: [gid],
    }),
    "rd-lib-bracket-line",
  );
  const label = mkText({
    id: "rd-lib-bracket-label",
    x: 18,
    y: 38,
    text: "base",
    strokeColor: COLOR_PALETTE.gray[3],
    fontSize: 13,
    groupIds: [gid],
  });
  return [line, label];
};

const mkVerificationRow = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-verify-row";
  const idTxt = mkText({
    id: "rd-lib-verify-id",
    x: 0,
    y: 0,
    text: "M1\nM2\nM3",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 13,
    fontWeight: "bold",
    groupIds: [gid],
  });
  const criticTxt = mkText({
    id: "rd-lib-verify-critic",
    x: 34,
    y: 0,
    text: "syntax\nlogic\nfaithfulness",
    strokeColor: COLOR_PALETTE.orange[4],
    fontSize: 13,
    fontWeight: "semibold",
    groupIds: [gid],
  });
  const checks = mkText({
    id: "rd-lib-verify-check",
    x: 118,
    y: 0,
    text: "✓\n✓\n✗",
    strokeColor: COLOR_PALETTE.green[4],
    fontSize: 14,
    fontWeight: "bold",
    groupIds: [gid],
  });
  return [idTxt, criticTxt, checks];
};

const mkLegendBar = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-legend";
  const box = mkBox({
    id: "rd-lib-legend-box",
    x: 0,
    y: 0,
    width: 268,
    height: 36,
    strokeColor: COLOR_PALETTE.gray[2],
    backgroundColor: "#fafbfd",
    strokeWidth: STROKE_WIDTH.thin,
    roundness: { type: ROUNDNESS.ADAPTIVE_RADIUS, value: 6 },
    groupIds: [gid],
  });
  const c1 = withId(
    newElement({
      type: "ellipse",
      x: 12,
      y: 11,
      width: 14,
      height: 14,
      strokeColor: COLOR_PALETTE.gray[4],
      backgroundColor: COLOR_PALETTE.gray[1],
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-legend-c1",
  );
  const t1 = mkText({
    id: "rd-lib-legend-t1",
    x: 32,
    y: 10,
    text: "latent state",
    strokeColor: COLOR_PALETTE.gray[3],
    fontSize: 12,
    groupIds: [gid],
  });
  const c2 = withId(
    newElement({
      type: "ellipse",
      x: 124,
      y: 11,
      width: 14,
      height: 14,
      strokeColor: COLOR_PALETTE.blue[4],
      backgroundColor: COLOR_PALETTE.blue[1],
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-legend-c2",
  );
  const c3 = withId(
    newElement({
      type: "ellipse",
      x: 141,
      y: 11,
      width: 14,
      height: 14,
      strokeColor: COLOR_PALETTE.green[3],
      backgroundColor: COLOR_PALETTE.green[1],
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-legend-c3",
  );
  const c4 = withId(
    newElement({
      type: "ellipse",
      x: 158,
      y: 11,
      width: 14,
      height: 14,
      strokeColor: COLOR_PALETTE.violet[3],
      backgroundColor: COLOR_PALETTE.violet[1],
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.medium,
      roughness: 0,
      groupIds: [gid],
    }),
    "rd-lib-legend-c4",
  );
  const t2 = mkText({
    id: "rd-lib-legend-t2",
    x: 178,
    y: 10,
    text: "draft beam",
    strokeColor: COLOR_PALETTE.gray[3],
    fontSize: 12,
    groupIds: [gid],
  });
  return [box, c1, t1, c2, c3, c4, t2];
};

const mkTransformerBlock = (): NonDeleted<ExcalidrawElement>[] => {
  const gid = "rd-lib-transformer";
  const frame = mkBox({
    id: "rd-lib-tf-frame",
    x: 0,
    y: 0,
    width: 184,
    height: 148,
    strokeColor: COLOR_PALETTE.gray[3],
    backgroundColor: "#fafbfd",
    strokeWidth: STROKE_WIDTH.thin,
    strokeStyle: "dashed",
    groupIds: [gid],
  });
  const layer1 = mkBox({
    id: "rd-lib-tf-l1",
    x: 14,
    y: 16,
    width: 156,
    height: 34,
    strokeColor: COLOR_PALETTE.violet[3],
    backgroundColor: COLOR_PALETTE.violet[1],
    strokeWidth: STROKE_WIDTH.medium,
    groupIds: [gid],
    boundTextId: "rd-lib-tf-t1",
  });
  const t1 = mkText({
    id: "rd-lib-tf-t1",
    x: 92,
    y: 33,
    text: "Feed-Forward MLP",
    strokeColor: COLOR_PALETTE.violet[4],
    fontSize: 13,
    fontWeight: "semibold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    containerId: "rd-lib-tf-l1",
    groupIds: [gid],
  });
  const norm = mkBox({
    id: "rd-lib-tf-norm",
    x: 14,
    y: 62,
    width: 156,
    height: 26,
    strokeColor: COLOR_PALETTE.gray[4],
    backgroundColor: COLOR_PALETTE.gray[1],
    strokeWidth: STROKE_WIDTH.thin,
    roundness: { type: ROUNDNESS.ADAPTIVE_RADIUS, value: 6 },
    groupIds: [gid],
    boundTextId: "rd-lib-tf-tnorm",
  });
  const tnorm = mkText({
    id: "rd-lib-tf-tnorm",
    x: 92,
    y: 75,
    text: "Add & LayerNorm",
    strokeColor: COLOR_PALETTE.black,
    fontSize: 12,
    fontWeight: "semibold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    containerId: "rd-lib-tf-norm",
    groupIds: [gid],
  });
  const attn = mkBox({
    id: "rd-lib-tf-attn",
    x: 14,
    y: 100,
    width: 156,
    height: 34,
    strokeColor: COLOR_PALETTE.blue[4],
    backgroundColor: COLOR_PALETTE.blue[1],
    strokeWidth: STROKE_WIDTH.medium,
    groupIds: [gid],
    boundTextId: "rd-lib-tf-tattn",
  });
  const tattn = mkText({
    id: "rd-lib-tf-tattn",
    x: 92,
    y: 117,
    text: "Multi-Head Attention",
    strokeColor: COLOR_PALETTE.blue[4],
    fontSize: 13,
    fontWeight: "semibold",
    textAlign: "center",
    verticalAlign: VERTICAL_ALIGN.MIDDLE,
    containerId: "rd-lib-tf-attn",
    groupIds: [gid],
  });
  return [frame, layer1, t1, norm, tnorm, attn, tattn];
};

const mkCommitNode = (): NonDeleted<ExcalidrawElement>[] => [
  withId(
    newElement({
      type: "ellipse",
      x: 0,
      y: 0,
      width: 28,
      height: 28,
      strokeColor: COLOR_PALETTE.blue[4],
      backgroundColor: COLOR_PALETTE.blue[1],
      fillStyle: "solid",
      strokeWidth: STROKE_WIDTH.bold,
      roughness: 0,
    }),
    "rd-lib-commit-node",
  ),
];

let cachedItems: LibraryItem[] | null = null;

export const getAcademicLibraryItems = (): LibraryItem[] => {
  if (cachedItems) {
    return cachedItems;
  }

  const created = 1735300000000;

  cachedItems = [
    {
      id: "rd-kit-database",
      status: "published",
      created,
      name: "Database Cylinder",
      elements: mkDatabaseCylinder(),
    },
    {
      id: "rd-kit-dimension-arrow",
      status: "published",
      created,
      name: "Dimension Span Arrow",
      elements: mkDimensionArrow(),
    },
    {
      id: "rd-kit-node-blue",
      status: "published",
      created,
      name: "Blue Module Node",
      elements: mkNodeWithLabel({
        prefix: "rd-lib-blue",
        width: 108,
        height: 38,
        label: "Encoder",
        strokeColor: COLOR_PALETTE.blue[3],
        backgroundColor: COLOR_PALETTE.blue[1],
        textColor: COLOR_PALETTE.blue[4],
      }),
    },
    {
      id: "rd-kit-node-green",
      status: "published",
      created,
      name: "Green Module Node",
      elements: mkNodeWithLabel({
        prefix: "rd-lib-green",
        width: 108,
        height: 38,
        label: "Router",
        strokeColor: COLOR_PALETTE.green[3],
        backgroundColor: COLOR_PALETTE.green[1],
        textColor: COLOR_PALETTE.green[4],
      }),
    },
    {
      id: "rd-kit-node-purple",
      status: "published",
      created,
      name: "Purple Module Node",
      elements: mkNodeWithLabel({
        prefix: "rd-lib-purple",
        width: 108,
        height: 38,
        label: "Verifier",
        strokeColor: COLOR_PALETTE.violet[3],
        backgroundColor: COLOR_PALETTE.violet[1],
        textColor: COLOR_PALETTE.violet[4],
      }),
    },
    {
      id: "rd-kit-node-crimson",
      status: "published",
      created,
      name: "Crimson Module Node",
      elements: mkNodeWithLabel({
        prefix: "rd-lib-crimson",
        width: 108,
        height: 38,
        label: "Decoder",
        strokeColor: COLOR_PALETTE.red[3],
        backgroundColor: COLOR_PALETTE.red[1],
        textColor: COLOR_PALETTE.red[4],
      }),
    },
    {
      id: "rd-kit-code-pill",
      status: "published",
      created,
      name: "Metric / Token Badge",
      elements: mkNodeWithLabel({
        prefix: "rd-lib-code",
        width: 112,
        height: 26,
        label: "kv[1:64]",
        strokeColor: COLOR_PALETTE.blue[3],
        backgroundColor: COLOR_PALETTE.blue[1],
        textColor: COLOR_PALETTE.black,
        fontSize: 12,
        fontFamily: FONT_FAMILY["JetBrains Mono"],
        fontWeight: "semibold",
        roundnessValue: 5,
      }),
    },
    {
      id: "rd-kit-rubric-card",
      status: "published",
      created,
      name: "Spec / Layer Card",
      elements: mkRubricCard(),
    },
    {
      id: "rd-kit-section-card",
      status: "published",
      created,
      name: "Paper Section Card",
      elements: mkPaperSectionCard(),
    },
    {
      id: "rd-kit-dashed-box",
      status: "published",
      created,
      name: "Dashed Subsystem Box",
      elements: mkDashedSubsystemBox(),
    },
    {
      id: "rd-kit-commit-node",
      status: "published",
      created,
      name: "DAG / Commit Node",
      elements: mkCommitNode(),
    },
    {
      id: "rd-kit-bracket",
      status: "published",
      created,
      name: "Grouping Bracket",
      elements: mkBracket(),
    },
    {
      id: "rd-kit-verify-row",
      status: "published",
      created,
      name: "Verification Checklist",
      elements: mkVerificationRow(),
    },
    {
      id: "rd-kit-legend",
      status: "published",
      created,
      name: "Figure Legend Bar",
      elements: mkLegendBar(),
    },
    {
      id: "rd-kit-transformer",
      status: "published",
      created,
      name: "Transformer Module",
      elements: mkTransformerBlock(),
    },
  ];

  return cachedItems;
};
