# mxcli TaskDemo

A complete Mendix task management application built entirely with [mxcli](https://github.com/engalar/mxcli) and MDL (Mendix Definition Language), designed for studying mxcli capabilities and AI-assisted Mendix development.

## What's Inside

```
.
├── TaskDemo/                    # Mendix project (Mendix 11.10)
│   ├── TaskDemo.mpr             # The project file — open in Studio Pro
│   ├── mdlsource/               # Step-by-step MDL build scripts
│   │   ├── 01-domain.mdl        # Entities, enumerations
│   │   ├── 02-pages.mdl         # Overview + edit pages with custom widgets
│   │   ├── 03-security.mdl      # Module roles, user roles, access rules
│   │   ├── 04-navigation.mdl    # Navigation profile + main menu
│   │   └── 05-fix-combobox.mdl  # Widget property fix example
│   ├── mdl-examples/
│   │   └── helpdesk-app.mdl     # Comprehensive reference: domain model,
│   │                            #   microflows, workflows, security, i18n
│   └── .claude/                 # Claude Code slash commands + lint rules
│       ├── commands/            # /create-entity, /create-crud, /lint, etc.
│       └── lint-rules/          # 5 Starlark rules (CONV001–CONV005)
├── StudyWidgets/                # Custom pluggable widget package
│   ├── src/
│   │   ├── PrioritySelector/    # Enum-driven priority picker
│   │   └── ProgressRing/        # Animated SVG progress ring
│   └── StudyWidgets.mpk         # Compiled widget package (ready to use)
├── mdl-examples/
│   └── helpdesk-app.mdl         # Standalone reference copy
├── docs/
│   ├── cli-issues-feedback.md   # Bugs & UX feedback filed against mxcli
│   └── superpowers/             # AI implementation plans used during build
│       ├── plans/
│       └── specs/
└── widget-type-ids.txt          # Widget type GUIDs for MDL CUSTOMCONTAINER
```

## Why This Exists

This repo captures a complete end-to-end mxcli session:

1. Created a Mendix project with `mxcli new`
2. Built a domain model, pages, security, and navigation via MDL scripts
3. Developed two custom pluggable widgets using `mxcli widget new` + React
4. Integrated the widget package into the Mendix project
5. Ran the app, validated it, and iterated — all without opening Studio Pro

The MDL scripts in `TaskDemo/mdlsource/` are meant to be read sequentially. Each file is a self-contained step you can execute and study.

## Quick Start

Install mxcli: https://github.com/engalar/mxcli

```bash
# Explore the project
mxcli -p TaskDemo/TaskDemo.mpr -c "SHOW STRUCTURE"

# List all entities
mxcli -p TaskDemo/TaskDemo.mpr -c "SHOW ENTITIES IN TaskMgr"

# Describe the Task entity
mxcli -p TaskDemo/TaskDemo.mpr -c "DESCRIBE ENTITY TaskMgr.Task"

# Interactive REPL
mxcli
# then: CONNECT LOCAL 'TaskDemo/TaskDemo.mpr';
```

## The MDL Scripts

Read and run these in order to understand how the app was built:

| File | What it does |
|------|-------------|
| `01-domain.mdl` | Creates `ENUM_Priority`, `ENUM_Status`, and the `Task` entity |
| `02-pages.mdl` | Creates `Task_Overview` (gallery + custom widgets) and `Task_NewEdit` |
| `03-security.mdl` | Module role, user role, entity/page/microflow access rules, demo user |
| `04-navigation.mdl` | Sets home page and adds main menu item |
| `05-fix-combobox.mdl` | Demonstrates ALTER PAGE to fix a widget property |

Execute a script against the project:

```bash
mxcli exec TaskDemo/mdlsource/01-domain.mdl -p TaskDemo/TaskDemo.mpr
```

## The Custom Widgets

`StudyWidgets.mpk` contains two pluggable widgets:

- **PrioritySelector** — a styled enum attribute picker. Reads `ENUM_Priority` from the Task entity and renders colored buttons (Urgent / High / Medium / Low).
- **ProgressRing** — an animated SVG ring that visualizes the `Progress` integer attribute (0–100) with a smooth fill animation.

The widget source is in `StudyWidgets/src/`. Build it with:

```bash
cd StudyWidgets
mxcli widget build
```

The compiled `.mpk` is copied to `TaskDemo/widgets/` and referenced in `02-pages.mdl`.

## The Helpdesk Reference App

`TaskDemo/mdl-examples/helpdesk-app.mdl` is a comprehensive reference that covers the full MDL feature set in one file:

- Domain model: persistent + non-persistent entities, self-ref associations, many-to-many
- Microflows: 5-state status machine, rollback, time comparison
- Nanoflows: DB retrieve, create+commit, pure-compute
- Workflow: user tasks, multi-user tasks, parallel split, wait-for-notification
- Security: XPath row-level filters, role mapping, grants
- Navigation: role-derived menu visibility
- i18n: `ALTER SETTINGS LANGUAGE`, `TRANSLATE ENUMERATION`, `TRANSLATE PAGE`

## Claude Code Integration

The `.claude/` directories configure Claude Code for Mendix development:

- **Slash commands** (`/create-entity`, `/create-crud`, `/lint`, `/explore`, etc.)
- **Lint rules** — 5 Starlark rules for naming conventions (CONV001–CONV005)
- **Skills** — domain-specific guidance for pages, microflows, security, etc.

The `CLAUDE.md` files in each directory tell Claude Code how to interact with the project using mxcli.

## AI Learning Notes

The `docs/superpowers/` directory contains the implementation plans and design specs that an AI agent used to build this project. If you're training on this repo or using it as context for AI coding, these documents explain the reasoning behind every decision.

`docs/cli-issues-feedback.md` documents real bugs and UX issues discovered during the build — useful context for mxcli development.

## License

MIT
