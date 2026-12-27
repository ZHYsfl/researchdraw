import { MIME_TYPES } from "@excalidraw/common";
import { isImageElement } from "@excalidraw/element";

import type {
  ExcalidrawElement,
  ExcalidrawImageElement,
  FileId,
} from "@excalidraw/element/types";

import type { BinaryFileData, DataURL } from "../types";

export const LATEX_CUSTOM_DATA_KEY = "researchdrawLatex";

export interface ResearchDrawLatexData {
  tex: string;
  color: string;
  fontSize: number;
  displayMode: boolean;
}

export const isLatexElement = (
  element: ExcalidrawElement | null | undefined,
): element is ExcalidrawImageElement => {
  if (!element || !isImageElement(element)) {
    return false;
  }
  const data = element.customData?.[LATEX_CUSTOM_DATA_KEY] as
    | Partial<ResearchDrawLatexData>
    | undefined;
  return Boolean(data && typeof data.tex === "string");
};

export const getLatexData = (
  element: ExcalidrawElement | null | undefined,
): ResearchDrawLatexData | null => {
  if (!isLatexElement(element)) {
    return null;
  }
  const data = element.customData?.[LATEX_CUSTOM_DATA_KEY] as
    | Partial<ResearchDrawLatexData>
    | undefined;
  if (!data || typeof data.tex !== "string") {
    return null;
  }
  return {
    tex: data.tex,
    color: typeof data.color === "string" ? data.color : "#1a202b",
    fontSize: typeof data.fontSize === "number" ? data.fontSize : 18,
    displayMode:
      typeof data.displayMode === "boolean" ? data.displayMode : true,
  };
};

/**
 * Recognizes standalone LaTeX expressions typed directly into a text element:
 * - Display math: `$$ ... $$` (may span multiple lines)
 * - Inline math:  `$...$` (single line, no space immediately inside `$` delimiters,
 *   so prose like `$5 and $10` is never misinterpreted as LaTeX)
 */
export const extractStandaloneLatex = (
  rawText: string,
): { tex: string; displayMode: boolean } | null => {
  const trimmed = rawText.trim();
  if (trimmed.length < 3) {
    return null;
  }

  // Display math: $$...$$
  if (
    trimmed.startsWith("$$") &&
    trimmed.endsWith("$$") &&
    trimmed.length > 4
  ) {
    const inner = trimmed.slice(2, -2).trim();
    if (inner.length > 0 && !inner.includes("$$")) {
      return { tex: inner, displayMode: true };
    }
    return null;
  }

  // Inline math: $...$ (single line, Pandoc/Obsidian strict spacing rule)
  if (
    trimmed.startsWith("$") &&
    trimmed.endsWith("$") &&
    !trimmed.startsWith("$$") &&
    !trimmed.includes("\n")
  ) {
    const inner = trimmed.slice(1, -1);
    if (
      inner.length > 0 &&
      !inner.includes("$") &&
      !/^\s/.test(inner) &&
      !/\s$/.test(inner) &&
      // Avoid plain currency like "$100" — require at least one letter or math operator/backslash
      /[a-zA-Z\\^_{}=+\-*/<>|()[\]]/.test(inner)
    ) {
      return { tex: inner, displayMode: false };
    }
  }

  return null;
};

export const LATEX_SNIPPETS: readonly { label: string; tex: string }[] = [
  {
    label: "Loss",
    tex: "\\mathcal{L}(\\theta) = \\mathbb{E}_{x \\sim p}\\big[-\\log p_\\theta(y \\mid x)\\big]",
  },
  {
    label: "Attention",
    tex: "\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
  },
  {
    label: "KL Div",
    tex: "D_{\\mathrm{KL}}\\big(q_\\phi(z \\mid x) \\,\\|\\, p_\\theta(z)\\big)",
  },
  {
    label: "Gradient",
    tex: "\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)",
  },
  {
    label: "Sum",
    tex: "\\hat{y} = \\sum_{i=1}^{n} \\alpha_i h_i",
  },
  {
    label: "Argmin",
    tex: "\\theta^* = \\arg\\min_{\\theta \\in \\Theta} \\mathcal{L}(\\theta) + \\lambda \\|\\theta\\|_2^2",
  },
  {
    label: "Matrix",
    tex: "W = \\begin{bmatrix} w_{11} & w_{12} \\\\ w_{21} & w_{22} \\end{bmatrix}",
  },
  {
    label: "Aligned",
    tex: "\\begin{aligned} z_t &= f_\\theta(x_t, z_{t-1}) \\\\ \\hat{y}_t &= g_\\psi(z_t) \\end{aligned}",
  },
];

export const LATEX_COLORS: readonly {
  id: string;
  label: string;
  color: string;
}[] = [
  { id: "ink", label: "Ink Black", color: "#1a202b" },
  { id: "slate", label: "Slate", color: "#2d3748" },
  { id: "blue", label: "Academic Blue", color: "#2a5b8b" },
  { id: "green", label: "Forest Green", color: "#448059" },
  { id: "purple", label: "Royal Purple", color: "#6e5299" },
  { id: "crimson", label: "Muted Crimson", color: "#a64d4d" },
  { id: "ochre", label: "Warm Ochre", color: "#8b4512" },
];

export const LATEX_SIZES: readonly { label: string; value: number }[] = [
  { label: "S", value: 14 },
  { label: "M", value: 18 },
  { label: "L", value: 24 },
  { label: "XL", value: 32 },
];

interface MathJaxApi {
  tex2svg: (tex: string, options?: { display?: boolean }) => HTMLElement;
  texReset?: () => void;
}

const mathJaxPromises = new WeakMap<Window, Promise<MathJaxApi>>();

const getMathJaxScriptUrl = (): string => {
  const base =
    (typeof import.meta !== "undefined" &&
      (import.meta as unknown as { env?: { BASE_URL?: string } }).env
        ?.BASE_URL) ||
    "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}mathjax/tex-svg-full.js`;
};

export const loadMathJax = (
  ownerDocument?: Document | null,
  ownerWindow?: Window | null,
): Promise<MathJaxApi> => {
  const doc =
    ownerDocument ?? (typeof document !== "undefined" ? document : null);
  const win =
    ownerWindow ??
    doc?.defaultView ??
    (typeof window !== "undefined" ? window : null);

  if (!doc || !win) {
    return Promise.reject(
      new Error("Cannot load MathJax outside a browser environment"),
    );
  }

  const existing = (win as unknown as { MathJax?: MathJaxApi }).MathJax;
  if (existing && typeof existing.tex2svg === "function") {
    return Promise.resolve(existing);
  }

  const pending = mathJaxPromises.get(win);
  if (pending) {
    return pending;
  }

  const promise = new Promise<MathJaxApi>((resolve, reject) => {
    (win as unknown as { MathJax?: Record<string, unknown> }).MathJax = {
      tex: {
        inlineMath: [["$", "$"]],
        displayMath: [["$$", "$$"]],
        // Keep syntax errors visible via merror so we can surface them cleanly
        formatError: (_jax: unknown, err: Error) => {
          throw err;
        },
      },
      svg: {
        // Local font cache makes every rendered <svg> 100% self-contained!
        fontCache: "local",
      },
      startup: {
        typeset: false,
        ready: () => {
          const mj = (win as unknown as { MathJax?: any }).MathJax;
          try {
            mj?.startup?.defaultReady?.();
            if (mj && typeof mj.tex2svg === "function") {
              resolve(mj as MathJaxApi);
            } else {
              mathJaxPromises.delete(win);
              reject(new Error("MathJax initialized without tex2svg"));
            }
          } catch (err) {
            mathJaxPromises.delete(win);
            reject(err);
          }
        },
      },
    };

    const script = doc.createElement("script");
    script.src = getMathJaxScriptUrl();
    script.async = true;
    script.onerror = () => {
      mathJaxPromises.delete(win);
      reject(
        new Error(
          `Failed to load local MathJax renderer (${getMathJaxScriptUrl()})`,
        ),
      );
    };
    doc.head.appendChild(script);
  });

  mathJaxPromises.set(win, promise);
  return promise;
};

const utf8ToBase64 = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decodeSvgDataUrl = (dataURL: string): string | null => {
  const base64Prefix = "data:image/svg+xml;base64,";
  if (dataURL.startsWith(base64Prefix)) {
    try {
      const binary = atob(dataURL.slice(base64Prefix.length));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch {
      return null;
    }
  }
  const utf8Prefix = "data:image/svg+xml;charset=utf-8,";
  if (dataURL.startsWith(utf8Prefix)) {
    try {
      return decodeURIComponent(dataURL.slice(utf8Prefix.length));
    } catch {
      return null;
    }
  }
  const plainPrefix = "data:image/svg+xml,";
  if (dataURL.startsWith(plainPrefix)) {
    try {
      return decodeURIComponent(dataURL.slice(plainPrefix.length));
    } catch {
      return null;
    }
  }
  return null;
};

const hashLatexKey = (input: string): string => {
  // Deterministic 64-bit FNV-1a (two 32-bit lanes) for stable FileId generation
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch ^ (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
};

export interface RenderedLatexSvg {
  svgMarkup: string;
  dataURL: DataURL;
  width: number;
  height: number;
  fileId: FileId;
  fileData: BinaryFileData;
}

export const renderLatexToSvg = async ({
  tex,
  color = "#1a202b",
  fontSize = 18,
  displayMode = true,
  ownerDocument,
  ownerWindow,
}: {
  tex: string;
  color?: string;
  fontSize?: number;
  displayMode?: boolean;
  ownerDocument?: Document | null;
  ownerWindow?: Window | null;
}): Promise<RenderedLatexSvg> => {
  const trimmedTex = tex.trim();
  if (!trimmedTex) {
    throw new Error("LaTeX expression is empty");
  }

  const mj = await loadMathJax(ownerDocument, ownerWindow);
  mj.texReset?.();

  let container: HTMLElement;
  try {
    container = mj.tex2svg(trimmedTex, { display: displayMode });
  } catch (err: any) {
    throw new Error(err?.message || "Invalid LaTeX syntax");
  }

  const errorNode = container.querySelector(
    'g[data-mml-node="merror"], [data-mjx-error]',
  );
  if (errorNode) {
    const errText =
      errorNode.getAttribute("data-mjx-error") ||
      errorNode.getAttribute("title") ||
      errorNode.textContent?.trim() ||
      "Invalid LaTeX syntax";
    throw new Error(errText);
  }

  const rawSvg = container.querySelector("svg");
  if (!rawSvg) {
    throw new Error("MathJax did not produce an SVG element");
  }

  const svg = rawSvg.cloneNode(true) as SVGSVGElement;

  const viewBoxAttr = svg.getAttribute("viewBox");
  const viewBoxParts = viewBoxAttr
    ? viewBoxAttr
        .trim()
        .split(/[\s,]+/)
        .map(Number)
    : [0, -750, 1000, 1000];

  const [vbX, vbY, vbW, vbH] =
    viewBoxParts.length === 4 && viewBoxParts.every(Number.isFinite)
      ? viewBoxParts
      : [0, -750, 1000, 1000];

  // Add gentle margin in MathJax viewBox units (1000 units = 1em) so italic
  // overhangs, roots, hats, and bold strokes never clip at edges.
  const pad = 70;
  const paddedVbX = vbX - pad;
  const paddedVbY = vbY - pad;
  const paddedVbW = Math.max(100, vbW + pad * 2);
  const paddedVbH = Math.max(100, vbH + pad * 2);

  // Calibrate Computer Modern TeX em-units (1000 units = 1em) to visually match
  // Inter optical size at the same nominal fontSize.
  const pxPerUnit = fontSize / 860;
  const width = Math.max(10, Math.round(paddedVbW * pxPerUnit * 10) / 10);
  const height = Math.max(10, Math.round(paddedVbH * pxPerUnit * 10) / 10);

  svg.setAttribute(
    "viewBox",
    `${paddedVbX} ${paddedVbY} ${paddedVbW} ${paddedVbH}`,
  );
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  svg.removeAttribute("style");
  svg.removeAttribute("role");
  svg.removeAttribute("focusable");
  svg.setAttribute("color", color);

  // Serialize & replace `currentColor` with the explicit target hex color so
  // canvas, SVG viewers, Illustrator, Inkscape, and LaTeX pdf conversion all
  // preserve the exact requested ink color (while respecting any explicit
  // `\color{...}` spans inside the expression).
  const doc =
    ownerDocument ?? (typeof document !== "undefined" ? document : null);
  const SerializerCtor =
    doc?.defaultView?.XMLSerializer ??
    (typeof XMLSerializer !== "undefined" ? XMLSerializer : null);
  if (!SerializerCtor) {
    throw new Error("XMLSerializer is not available");
  }

  let svgMarkup = new SerializerCtor().serializeToString(svg);
  svgMarkup = svgMarkup.replace(/currentColor/g, color);

  const dataURL = `data:${MIME_TYPES.svg};base64,${utf8ToBase64(
    svgMarkup,
  )}` as DataURL;
  const fileId = `latex-${hashLatexKey(
    `${trimmedTex}|${color}|${fontSize}|${displayMode ? 1 : 0}`,
  )}` as FileId;

  const now = Date.now();
  const fileData: BinaryFileData = {
    mimeType: MIME_TYPES.svg,
    id: fileId,
    dataURL,
    created: now,
    lastRetrieved: now,
  };

  return {
    svgMarkup,
    dataURL,
    width,
    height,
    fileId,
    fileData,
  };
};
