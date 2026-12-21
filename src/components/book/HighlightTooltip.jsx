"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const GAP = 8;
const TOOLTIP_HEIGHT = 36;
const VIEWPORT_PADDING = 8;

function getTooltipText({ highlightMode, isHighlighted, hasNote }) {
  if (!isHighlighted) return null;

  if (highlightMode) {
    return "Đoạn này đã được highlight";
  }

  if (!hasNote) {
    return "Highlight chưa có ghi chú · Click để thêm";
  }

  return "Click để xem ghi chú";
}

function calculatePosition(rect) {
  const showAbove = rect.top > TOOLTIP_HEIGHT + GAP + VIEWPORT_PADDING;

  const top = showAbove ? rect.top - TOOLTIP_HEIGHT - GAP : rect.bottom + GAP;

  const left = Math.max(
    VIEWPORT_PADDING,
    Math.min(rect.left + rect.width / 2, window.innerWidth - VIEWPORT_PADDING),
  );

  return {
    top: Math.max(VIEWPORT_PADDING, top),
    left,
    placement: showAbove ? "top" : "bottom",
  };
}

export default function HighlightTooltip({ target }) {
  const [pos, setPos] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!target?.rect) {
      setPos(null);
      setVisible(false);
      return;
    }

    let frameId;

    const updatePosition = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(() => {
        setPos(calculatePosition(target.rect));
      });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [target?.rect]);

  useEffect(() => {
    if (!pos) return;

    setVisible(false);

    const frameId = requestAnimationFrame(() => {
      setVisible(true);
    });

    return () => cancelAnimationFrame(frameId);
  }, [pos]);

  if (typeof document === "undefined" || !pos) {
    return null;
  }

  const text = getTooltipText(target);

  if (!text) return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="highlight-tooltip"
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        transform: `translateX(-50%) translateY(${visible ? 0 : 6}px)`,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.18s ease, transform 0.18s ease",
        zIndex: 20000,
        pointerEvents: "none",
        maxWidth: "calc(100vw - 16px)",
      }}
    >
      <div className="relative max-w-[240px] rounded-md bg-neutral-900 px-2 py-1 text-center text-[11px] font-medium text-neutral-100 shadow-lg">
        {text}

        <div
          className={`absolute left-1/2 -translate-x-1/2 border-4 border-transparent ${
            pos.placement === "top"
              ? "top-full border-t-neutral-900"
              : "bottom-full border-b-neutral-900"
          }`}
        />
      </div>
    </div>,
    document.body,
  );
}
