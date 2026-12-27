import clsx from "clsx";
import React, { useEffect, useRef, useState } from "react";

import {
  KEYS,
  isTransparent,
  viewportCoordsToSceneCoords,
} from "@excalidraw/common";
import {
  newElementWith,
  newImageElement,
  syncMovedIndices,
} from "@excalidraw/element";
import { CaptureUpdateAction } from "@excalidraw/history";

import type { ExcalidrawElement } from "@excalidraw/element/types";

import { updateActiveTool } from "../appState";

import {
  LATEX_COLORS,
  LATEX_CUSTOM_DATA_KEY,
  LATEX_SIZES,
  LATEX_SNIPPETS,
  getLatexData,
  isLatexElement,
  renderLatexToSvg,
} from "../latex/latexToSvg";
import { getShortcutKey } from "../shortcut";

import { Dialog } from "./Dialog";
import { LatexIcon } from "./icons";

import "./LatexDialog.scss";

import type { RenderedLatexSvg } from "../latex/latexToSvg";
import type { AppClassProperties, UIAppState } from "../types";

const DEFAULT_LATEX_EXPRESSION =
  "\\mathcal{L}(\\theta) = \\mathbb{E}_{x \\sim p}\\big[-\\log p_\\theta(y \\mid x)\\big]";

export const LatexDialog = ({
  app,
  appState,
  elementId,
  initialTex,
  onClose,
}: {
  app: AppClassProperties;
  appState: UIAppState;
  elementId?: ExcalidrawElement["id"];
  initialTex?: string;
  onClose: () => void;
}) => {
  const existingElement = elementId
    ? app.scene.getNonDeletedElement(elementId)
    : null;
  const existingLatex = isLatexElement(existingElement)
    ? getLatexData(existingElement)
    : null;

  const defaultColor =
    existingLatex?.color ||
    (!isTransparent(appState.currentItemStrokeColor)
      ? appState.currentItemStrokeColor
      : "#1a202b");

  const [tex, setTex] = useState<string>(
    existingLatex?.tex ?? initialTex ?? DEFAULT_LATEX_EXPRESSION,
  );
  const [color, setColor] = useState<string>(defaultColor);
  const [fontSize, setFontSize] = useState<number>(
    existingLatex?.fontSize ?? 18,
  );
  const [displayMode, setDisplayMode] = useState<boolean>(
    existingLatex?.displayMode ?? true,
  );

  const [preview, setPreview] = useState<RenderedLatexSvg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const renderCounterRef = useRef(0);

  useEffect(() => {
    const timer = app.ownerWindow.setTimeout(() => {
      const textarea = textareaRef.current;
      if (textarea) {
        textarea.focus();
        textarea.select();
      }
    }, 30);
    return () => app.ownerWindow.clearTimeout(timer);
  }, [app.ownerWindow]);

  useEffect(() => {
    const trimmed = tex.trim();
    if (!trimmed) {
      setPreview(null);
      setError(null);
      setIsRendering(false);
      return;
    }

    const reqId = ++renderCounterRef.current;
    setIsRendering(true);

    const debounceId = app.ownerWindow.setTimeout(() => {
      renderLatexToSvg({
        tex: trimmed,
        color,
        fontSize,
        displayMode,
        ownerDocument: app.ownerDocument,
        ownerWindow: app.ownerWindow,
      })
        .then((rendered) => {
          if (renderCounterRef.current !== reqId) {
            return;
          }
          setPreview(rendered);
          setError(null);
          setIsRendering(false);
        })
        .catch((err: any) => {
          if (renderCounterRef.current !== reqId) {
            return;
          }
          setError(err?.message || "Invalid LaTeX expression");
          setIsRendering(false);
        });
    }, 70);

    return () => app.ownerWindow.clearTimeout(debounceId);
  }, [tex, color, fontSize, displayMode, app.ownerDocument, app.ownerWindow]);

  const handleSubmit = async () => {
    const trimmed = tex.trim();
    if (!trimmed) {
      return;
    }

    let rendered = preview;
    if (
      !rendered ||
      error ||
      isRendering ||
      rendered.fileData.dataURL.length === 0
    ) {
      try {
        rendered = await renderLatexToSvg({
          tex: trimmed,
          color,
          fontSize,
          displayMode,
          ownerDocument: app.ownerDocument,
          ownerWindow: app.ownerWindow,
        });
      } catch (err: any) {
        setError(err?.message || "Invalid LaTeX expression");
        return;
      }
    }

    const latexMeta = {
      tex: trimmed,
      color,
      fontSize,
      displayMode,
    };

    app.addFiles([rendered.fileData]);

    const currentElements = app.scene.getElementsIncludingDeleted();

    if (existingElement && isLatexElement(existingElement)) {
      // Preserve visual center when formula dimensions change
      const cx = existingElement.x + existingElement.width / 2;
      const cy = existingElement.y + existingElement.height / 2;

      const updatedElement = newElementWith(existingElement, {
        fileId: rendered.fileId,
        status: "saved",
        width: rendered.width,
        height: rendered.height,
        x: cx - rendered.width / 2,
        y: cy - rendered.height / 2,
        strokeColor: color,
        customData: {
          ...existingElement.customData,
          [LATEX_CUSTOM_DATA_KEY]: latexMeta,
        },
      });

      const nextElements = currentElements.map((el) =>
        el.id === existingElement.id ? updatedElement : el,
      );

      app.syncActionResult({
        elements: nextElements,
        appState: {
          openDialog: null,
          selectedElementIds: { [updatedElement.id]: true },
        },
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
    } else {
      const center = viewportCoordsToSceneCoords(
        {
          clientX: app.state.offsetLeft + app.state.width / 2,
          clientY: app.state.offsetTop + app.state.height / 2,
        },
        app.state,
      );

      const newEl = newImageElement({
        type: "image",
        fileId: rendered.fileId,
        status: "saved",
        x: center.x - rendered.width / 2,
        y: center.y - rendered.height / 2,
        width: rendered.width,
        height: rendered.height,
        strokeColor: color,
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 1,
        strokeStyle: "solid",
        roughness: 0,
        roundness: null,
        opacity: appState.currentItemOpacity,
        locked: false,
        customData: {
          [LATEX_CUSTOM_DATA_KEY]: latexMeta,
        },
      });

      const nextElements = syncMovedIndices(
        [...currentElements, newEl],
        new Map([[newEl.id, newEl]]),
      );

      app.syncActionResult({
        elements: nextElements,
        appState: {
          openDialog: null,
          selectedElementIds: { [newEl.id]: true },
          activeTool: updateActiveTool(app.state, { type: "selection" }),
        },
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
    }

    app.focusContainer();
  };

  return (
    <Dialog
      className="LatexDialog"
      size="small"
      onCloseRequest={onClose}
      title={
        <div className="LatexDialog__title">
          <span className="LatexDialog__titleIcon">{LatexIcon}</span>
          <span>
            {existingLatex ? "Edit LaTeX Formula" : "Insert LaTeX Formula"}
          </span>
        </div>
      }
    >
      <div className="LatexDialog__body">
        <div
          className={clsx("LatexDialog__preview", {
            "LatexDialog__preview--error": !!error,
            "LatexDialog__preview--dark": appState.theme === "dark",
          })}
          data-testid="latex-preview"
        >
          {preview ? (
            <img
              src={preview.dataURL}
              alt={tex}
              width={preview.width}
              height={preview.height}
              className="LatexDialog__previewImg"
            />
          ) : isRendering ? (
            <span className="LatexDialog__placeholder">
              Rendering LaTeX formula…
            </span>
          ) : (
            <span className="LatexDialog__placeholder">
              Enter a LaTeX expression below to preview
            </span>
          )}
        </div>

        {error && (
          <div className="LatexDialog__error" role="alert">
            {error}
          </div>
        )}

        <div className="LatexDialog__snippets">
          {LATEX_SNIPPETS.map((snippet) => (
            <button
              key={snippet.label}
              type="button"
              className="LatexDialog__snippet"
              onClick={() => {
                setTex(snippet.tex);
                textareaRef.current?.focus();
              }}
              title={snippet.tex}
            >
              {snippet.label}
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          className="LatexDialog__input"
          data-testid="latex-input"
          rows={3}
          spellCheck={false}
          value={tex}
          placeholder="\mathcal{L}(\theta) = \sum_{i=1}^n \ell(f_\theta(x_i), y_i)"
          onChange={(e) => setTex(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === KEYS.ESCAPE) {
              e.stopPropagation();
              onClose();
              return;
            }
            if ((e.metaKey || e.ctrlKey) && e.key === KEYS.ENTER) {
              e.preventDefault();
              e.stopPropagation();
              handleSubmit();
              return;
            }
            // Prevent canvas single-key shortcuts while typing LaTeX
            e.stopPropagation();
          }}
        />

        <div className="LatexDialog__controls">
          <div className="LatexDialog__controlGroup">
            <span className="LatexDialog__label">Color</span>
            <div className="LatexDialog__colors">
              {LATEX_COLORS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  data-testid={`latex-color-${item.id}`}
                  className={clsx("LatexDialog__colorSwatch", {
                    "LatexDialog__colorSwatch--active":
                      color.toLowerCase() === item.color.toLowerCase(),
                  })}
                  style={{ backgroundColor: item.color }}
                  onClick={() => setColor(item.color)}
                />
              ))}
            </div>
          </div>

          <div className="LatexDialog__controlGroup">
            <span className="LatexDialog__label">Size</span>
            <div className="LatexDialog__segmented">
              {LATEX_SIZES.map((sz) => (
                <button
                  key={sz.label}
                  type="button"
                  data-testid={`latex-size-${sz.label}`}
                  className={clsx("LatexDialog__segBtn", {
                    "LatexDialog__segBtn--active": fontSize === sz.value,
                  })}
                  onClick={() => setFontSize(sz.value)}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="LatexDialog__controlGroup">
            <span className="LatexDialog__label">Mode</span>
            <div className="LatexDialog__segmented">
              <button
                type="button"
                className={clsx("LatexDialog__segBtn", {
                  "LatexDialog__segBtn--active": displayMode,
                })}
                onClick={() => setDisplayMode(true)}
              >
                Display
              </button>
              <button
                type="button"
                className={clsx("LatexDialog__segBtn", {
                  "LatexDialog__segBtn--active": !displayMode,
                })}
                onClick={() => setDisplayMode(false)}
              >
                Inline
              </button>
            </div>
          </div>
        </div>

        <div className="LatexDialog__footer">
          <span className="LatexDialog__hint">
            Tip: Double-click any formula to edit, or type <code>$x^2$</code>{" "}
            directly with the Text tool.
          </span>
          <div className="LatexDialog__actions">
            <button
              type="button"
              className="LatexDialog__btn LatexDialog__btn--secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="latex-submit"
              className="LatexDialog__btn LatexDialog__btn--primary"
              disabled={!tex.trim() || !!error}
              onClick={handleSubmit}
            >
              {existingLatex ? "Update" : "Insert"} (
              {getShortcutKey("CtrlOrCmd+Enter")})
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};
