import { createElement } from "react";

const PRIORITIES = [
    { value: "Urgent", color: "#ef4444", label: "Urgent" },
    { value: "High",   color: "#f97316", label: "High"   },
    { value: "Medium", color: "#eab308", label: "Medium" },
    { value: "Low",    color: "#22c55e", label: "Low"    },
];

export function PrioritySelector({ priority, editable }) {
    const current = priority?.value ?? "";
    const isEditable = editable !== false;

    const handleClick = value => {
        if (!isEditable) return;
        if (priority?.setValue) priority.setValue(value);
    };

    return createElement(
        "div",
        { style: { display: "flex", gap: "8px", alignItems: "center" } },
        PRIORITIES.map(({ value, color, label }) =>
            createElement("div", {
                key: value,
                title: label,
                onClick: () => handleClick(value),
                style: {
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: color,
                    opacity: current === value ? 1 : 0.25,
                    boxShadow: current === value ? `0 0 8px ${color}88` : "none",
                    cursor: isEditable ? "pointer" : "default",
                    transition: "opacity 0.2s ease, box-shadow 0.2s ease",
                    flexShrink: 0,
                },
            })
        )
    );
}
