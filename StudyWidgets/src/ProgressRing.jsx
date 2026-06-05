import { createElement } from "react";

const SIZES = { small: 40, medium: 64, large: 96 };

function strokeColor(pct) {
    if (pct >= 71) return "#22c55e";
    if (pct >= 41) return "#eab308";
    return "#6366f1";
}

export function ProgressRing({ progress, size, showLabel }) {
    const pct    = Math.min(100, Math.max(0, progress?.value ?? 0));
    const px     = SIZES[size ?? "medium"] ?? 64;
    const r      = (px - 8) / 2;
    const circ   = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);
    const color  = strokeColor(pct);
    const labelPx = Math.round(px * 0.2);

    return createElement(
        "div",
        { style: { display: "inline-block", position: "relative", width: px, height: px } },
        createElement(
            "svg",
            { width: px, height: px, viewBox: `0 0 ${px} ${px}`, style: { transform: "rotate(-90deg)" } },
            createElement("circle", {
                cx: px / 2, cy: px / 2, r,
                fill: "none", stroke: "#e2e8f0", strokeWidth: 6,
            }),
            createElement("circle", {
                cx: px / 2, cy: px / 2, r,
                fill: "none", stroke: color, strokeWidth: 6,
                strokeDasharray: circ,
                strokeDashoffset: offset,
                strokeLinecap: "round",
                style: { transition: "stroke-dashoffset 0.4s ease" },
            })
        ),
        showLabel !== false && createElement(
            "div",
            {
                style: {
                    position: "absolute", inset: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: `${labelPx}px`, fontWeight: 700, color: "#374151",
                    pointerEvents: "none",
                },
            },
            `${pct}%`
        )
    );
}
