import React from "react";

import {
  ACADEMIC_STYLE_PRESETS,
  DEFAULT_ELEMENT_PROPS,
  DEFAULT_FONT_FAMILY,
  DEFAULT_FONT_SIZE,
  FONT_FAMILY,
  MIME_TYPES,
  ROUGHNESS,
  getFontFamilyString,
  getFontString,
} from "@excalidraw/common";
import {
  newElement,
  newImageElement,
  newTextElement,
} from "@excalidraw/element";

import type { ExcalidrawTextElement, FileId } from "@excalidraw/element/types";

import { getDefaultAppState } from "../appState";
import { restoreAppState, restoreElements } from "../data/restore";
import { Excalidraw } from "../index";
import {
  LATEX_CUSTOM_DATA_KEY,
  extractStandaloneLatex,
} from "../latex/latexToSvg";
import { exportScene } from "../scene/export";

import { API } from "./helpers/api";
import { fireEvent, queryByTestId, render } from "./test-utils";

import type { DataURL } from "../types";

const { h } = window;

describe("ResearchDraw publication-grade academic mode", () => {
  beforeEach(async () => {
    localStorage.clear();
    await render(<Excalidraw handleKeyboardGlobally={true} />);
  });

  it("initializes with crisp academic defaults out of the box", () => {
    const appState = getDefaultAppState();
    expect(DEFAULT_ELEMENT_PROPS.roughness).toBe(ROUGHNESS.architect);
    expect(DEFAULT_ELEMENT_PROPS.fillStyle).toBe("solid");
    expect(DEFAULT_FONT_FAMILY).toBe(FONT_FAMILY.Inter);
    expect(DEFAULT_FONT_SIZE).toBe(16);
    expect(appState.currentItemRoughness).toBe(0);
    expect(appState.currentItemFontFamily).toBe(FONT_FAMILY.Inter);
    expect(appState.currentItemFontSize).toBe(16);
    expect(appState.currentItemEndArrowhead).toBe("triangle");
  });

  it("toggles Bold, SemiBold, and Italic ON and OFF cleanly via UI buttons", () => {
    const text = API.createElement({
      type: "text",
      text: "Theorem 1",
    });
    API.setElements([text]);
    API.setSelectedElements([text]);

    const getText = () =>
      h.elements.find((el) => el.id === text.id) as ExcalidrawTextElement;

    // Bold ON -> Bold OFF
    fireEvent.click(queryByTestId(document.body, "fontWeight-bold")!);
    expect(getText().fontWeight).toBe("bold");
    expect(h.state.currentItemFontWeight).toBe("bold");

    fireEvent.click(queryByTestId(document.body, "fontWeight-bold")!);
    expect(getText().fontWeight).toBe("normal");
    expect(h.state.currentItemFontWeight).toBe("normal");

    // SemiBold ON -> SemiBold OFF
    fireEvent.click(queryByTestId(document.body, "fontWeight-semibold")!);
    expect(getText().fontWeight).toBe("semibold");

    fireEvent.click(queryByTestId(document.body, "fontWeight-semibold")!);
    expect(getText().fontWeight).toBe("normal");

    // Italic ON -> Italic OFF
    fireEvent.click(queryByTestId(document.body, "fontStyle-italic")!);
    expect(getText().fontStyle).toBe("italic");
    expect(h.state.currentItemFontStyle).toBe("italic");

    fireEvent.click(queryByTestId(document.body, "fontStyle-italic")!);
    expect(getText().fontStyle).toBe("normal");
    expect(h.state.currentItemFontStyle).toBe("normal");
  });

  it("toggles Bold and Italic ON and OFF on container bound text", () => {
    const rect = API.createElement({
      type: "rectangle",
      width: 140,
      height: 50,
    });
    const label = API.createElement({
      type: "text",
      text: "goal-1",
      containerId: rect.id,
    });
    API.setElements([rect, label]);
    API.updateElement(rect, {
      boundElements: [{ type: "text", id: label.id }],
    });
    API.setSelectedElements([rect]);

    const getLabel = () =>
      h.elements.find((el) => el.id === label.id) as ExcalidrawTextElement;

    fireEvent.click(queryByTestId(document.body, "fontWeight-bold")!);
    expect(getLabel().fontWeight).toBe("bold");
    fireEvent.click(queryByTestId(document.body, "fontWeight-bold")!);
    expect(getLabel().fontWeight).toBe("normal");

    fireEvent.click(queryByTestId(document.body, "fontStyle-italic")!);
    expect(getLabel().fontStyle).toBe("italic");
    fireEvent.click(queryByTestId(document.body, "fontStyle-italic")!);
    expect(getLabel().fontStyle).toBe("normal");
  });

  it("applies one-click academic semantic presets to containers and bound labels", () => {
    const rect = API.createElement({
      type: "rectangle",
      width: 140,
      height: 50,
    });
    const label = API.createElement({
      type: "text",
      text: "goal-2 ✓",
      containerId: rect.id,
    });
    API.setElements([rect, label]);
    API.updateElement(rect, {
      boundElements: [{ type: "text", id: label.id }],
    });
    API.setSelectedElements([rect]);

    const greenPreset = ACADEMIC_STYLE_PRESETS.find((p) => p.id === "green")!;
    fireEvent.click(queryByTestId(document.body, "academic-preset-green")!);

    const updatedRect = h.elements.find((el) => el.id === rect.id)!;
    const updatedLabel = h.elements.find((el) => el.id === label.id)!;
    expect(updatedRect.strokeColor).toBe(greenPreset.strokeColor);
    expect(updatedRect.backgroundColor).toBe(greenPreset.backgroundColor);
    expect(updatedRect.fillStyle).toBe("solid");
    expect(updatedLabel.strokeColor).toBe(greenPreset.textColor);
  });

  it("preserves ResearchDraw fontWeight/fontStyle and legacy Excalidraw scenes during restore", () => {
    const academicText = newTextElement({
      x: 0,
      y: 0,
      text: "Lemma 2",
      fontFamily: FONT_FAMILY.Inter,
      fontWeight: "bold",
      fontStyle: "italic",
    });
    const legacyRect = newElement({
      type: "rectangle",
      x: 100,
      y: 100,
      width: 120,
      height: 60,
      roughness: 1,
      fillStyle: "hachure",
      strokeColor: "#1e1e1e",
      backgroundColor: "transparent",
    });

    const restored = restoreElements([academicText, legacyRect], null);
    const restoredText = restored[0] as ExcalidrawTextElement;
    expect(restoredText.fontWeight).toBe("bold");
    expect(restoredText.fontStyle).toBe("italic");
    expect(restoredText.fontFamily).toBe(FONT_FAMILY.Inter);

    expect(restored[1].roughness).toBe(1);
    expect(restored[1].fillStyle).toBe("hachure");
    expect(restored[1].backgroundColor).toBe("transparent");

    const restoredLegacyState = restoreAppState(
      {
        currentItemStrokeWidth: 4,
        currentItemStrokeWidthKey: undefined,
      } as any,
      null,
    );
    expect(restoredLegacyState.currentItemStrokeWidthKey).toBe("bold");
  });

  it("quotes CSS font family names containing digits like Source Serif 4", () => {
    expect(
      getFontFamilyString({ fontFamily: FONT_FAMILY["Source Serif 4"] }),
    ).toBe("'Source Serif 4', serif, Segoe UI Emoji");
    expect(
      getFontString({
        fontFamily: FONT_FAMILY["Source Serif 4"],
        fontSize: 16,
        fontWeight: "bold",
        fontStyle: "italic",
      }),
    ).toBe("italic 700 16px 'Source Serif 4', serif, Segoe UI Emoji");

    const text = API.createElement({ type: "text", text: "Theorem 1" });
    API.setElements([text]);
    API.setSelectedElements([text]);
    fireEvent.click(queryByTestId(document.body, "font-family-serif")!);
    const updated = h.elements.find(
      (el) => el.id === text.id,
    ) as ExcalidrawTextElement;
    expect(updated.fontFamily).toBe(FONT_FAMILY["Source Serif 4"]);
  });

  it("exports SVG with font-weight, font-style, and round stroke-linejoin", async () => {
    const rect = newElement({
      type: "rectangle",
      x: 10,
      y: 10,
      width: 120,
      height: 50,
      roughness: 0,
      roundness: { type: 3 },
      strokeColor: "#2a5b8b",
      backgroundColor: "#e3ecf5",
      fillStyle: "solid",
    });
    const text = newTextElement({
      x: 30,
      y: 25,
      text: "goal-1 ✓",
      fontFamily: FONT_FAMILY.Inter,
      fontWeight: "bold",
      fontStyle: "italic",
      strokeColor: "#2a5b8b",
    });

    const svg = await exportScene({
      type: "svg",
      data: {
        elements: [rect, text],
        appState: { viewBackgroundColor: "#ffffff" },
        files: {},
      },
      config: { canvasBackgroundColor: false },
    });

    const serialized = svg.outerHTML;
    expect(serialized).toContain('font-weight="700"');
    expect(serialized).toContain('font-style="italic"');
    expect(serialized).toContain('stroke-linejoin="round"');
    expect(serialized).toContain("goal-1 ✓");
  });

  it("extracts standalone LaTeX expressions while ignoring normal currency text", () => {
    expect(extractStandaloneLatex("$\\mathcal{L}(\\theta)$")).toEqual({
      tex: "\\mathcal{L}(\\theta)",
      displayMode: false,
    });
    expect(extractStandaloneLatex("$$\\sum_{i=1}^n x_i$$")).toEqual({
      tex: "\\sum_{i=1}^n x_i",
      displayMode: true,
    });
    expect(extractStandaloneLatex("$5 and $10")).toBeNull();
    expect(extractStandaloneLatex("$100")).toBeNull();
    expect(extractStandaloneLatex("$ spaced $")).toBeNull();
    expect(extractStandaloneLatex("goal-1")).toBeNull();
  });

  it("inlines pure vector SVG paths with scoped IDs for multiple LaTeX formulas", async () => {
    const sampleFormulaSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -700 1000 900" width="40" height="36"><defs><path id="MJX-1-TEX-I-1D465" d="M10 10L90 90"/></defs><g fill="#2a5b8b"><use href="#MJX-1-TEX-I-1D465"/></g></svg>`;
    const dataURL = `data:${MIME_TYPES.svg};base64,${btoa(
      sampleFormulaSvg,
    )}` as DataURL;

    const f1 = newImageElement({
      type: "image",
      x: 10,
      y: 10,
      width: 40,
      height: 36,
      fileId: "latex-1" as FileId,
      status: "saved",
      customData: {
        [LATEX_CUSTOM_DATA_KEY]: {
          tex: "x",
          color: "#2a5b8b",
          fontSize: 18,
          displayMode: true,
        },
      },
    });
    const f2 = newImageElement({
      type: "image",
      x: 80,
      y: 10,
      width: 40,
      height: 36,
      fileId: "latex-2" as FileId,
      status: "saved",
      customData: {
        [LATEX_CUSTOM_DATA_KEY]: {
          tex: "x",
          color: "#448059",
          fontSize: 18,
          displayMode: true,
        },
      },
    });

    const svg = await exportScene({
      type: "svg",
      data: {
        elements: [f1, f2],
        appState: { viewBackgroundColor: "#ffffff" },
        files: {
          ["latex-1" as FileId]: {
            id: "latex-1" as FileId,
            mimeType: MIME_TYPES.svg,
            dataURL,
            created: 1,
          },
          ["latex-2" as FileId]: {
            id: "latex-2" as FileId,
            mimeType: MIME_TYPES.svg,
            dataURL,
            created: 1,
          },
        },
      },
      config: { canvasBackgroundColor: false },
    });

    const serialized = svg.outerHTML;
    expect(serialized).not.toContain("data:image/svg+xml");
    expect(serialized).toContain(`mjx-${f1.id}-MJX-1-TEX-I-1D465`);
    expect(serialized).toContain(`mjx-${f2.id}-MJX-1-TEX-I-1D465`);
    expect(serialized).toContain("M10 10L90 90");
  });
});
