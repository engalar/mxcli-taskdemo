"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomCaption = function (props) {
    return "ProgressRing";
};
exports.getPreview = function (props, isDarkMode) {
    return {
        type: "RowLayout",
        columnSize: "grow",
        children: [{
            type: "Text",
            content: "ProgressRing",
            fontColor: isDarkMode ? "#cba6f7" : "#89b4fa",
        }]
    };
};
