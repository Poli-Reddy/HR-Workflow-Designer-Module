# HR Workflow Designer

A React Flow canvas where each node type is defined by a single config object in the registry. Adding a new node type takes 15 minutes and zero new components.

A visual HR Workflow Designer module where an HR admin can create and test internal workflows such as onboarding, leave approval, or document verification — built as a functional prototype demonstrating React expertise, TypeScript discipline, and scalable architecture.

---

## Screenshots

**Canvas with multi-node workflow and form configuration panel**

![Canvas with nodes and Start configuration panel](docs/screenshots/canvas-with-nodes.png)

**Node form panel — schema-driven fields, zero switch-cases on node type**

![Start node configuration form](docs/screenshots/start-node-config.png)

**Task node selected — full form with title, description, assignee, due date, custom fields**

![Task node form panel](docs/screenshots/task-form-panel.png)

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
open http://localhost:3000
```

---

## Architecture

### Core Design: NodeRegistry Pattern

The #1 architectural decision is the **NodeRegistry pattern** — a single object where each node type is fully described by a configuration schema.

```
+--------------------------------------------------------------+
|                     NODE_CONFIGS                             |
|  Record<NodeType, NodeConfig>                                |
|                                                              |
|  Each entry defines:                                         |
|    type, label, color, icon                                  |
|    fields[]   ->  drives the form panel automatically        |
|    handles[]  ->  React Flow source/target ports             |
|    validate() ->  per-node validation                        |
|    simulateStep() -> sandbox simulation behavior             |
+--------------------------------------------------------------+
         |              |              |              |
         v              v              v              v
   WorkflowNode   NodeFormPanel   NodeSidebar    SandboxPanel
   (one generic   (schema-driven  (reads from    (uses registry
    component)     form renderer)   registry)     simulateStep)
```

There are NO switch-cases or if-else chains per node type anywhere in this codebase. The canvas, form panel, sidebar, validator, and simulator all read from the single registry.

### 4 Key Architectural Decisions

| Decision | Why |
|---|---|
| NodeRegistry vs switch-case per node | Adding a new node type = 1 config object, 0 new components |
| MSW over json-server | Real network interception, works identically in dev and Vitest tests |
| zundo temporal middleware | 50-step undo/redo with zero custom implementation |
| BFS cycle detection on connect | Prevents invalid workflows at creation time, not post-hoc |

---

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx               Root layout with Inter font and MSW provider
│   ├── page.tsx                 Three-panel WorkflowDesigner
│   ├── providers.tsx            MSW initialization wrapper
│   └── globals.css              Tailwind v4 + custom animations
├── components/
│   ├── canvas/
│   │   └── WorkflowCanvas.tsx   React Flow with drag-drop and BFS cycle detection
│   ├── nodes/
│   │   └── WorkflowNode.tsx     ONE generic node component, reads from registry
│   ├── forms/
│   │   ├── NodeFormPanel.tsx    Schema-driven form panel (zero switch-cases)
│   │   ├── FieldRenderer.tsx    Maps FieldSchema types to UI primitives
│   │   └── KVPairEditor.tsx     Key-value pair editor
│   ├── sidebar/
│   │   └── NodeSidebar.tsx      Draggable palette, undo/redo, export/import
│   └── sandbox/
│       └── SandboxPanel.tsx     Workflow testing with animated step log
├── stores/
│   └── workflow-store.ts        Zustand + zundo (50-step undo/redo)
├── lib/
│   ├── registry/
│   │   ├── node-registry.ts     THE source of truth — all 5 node configs
│   │   └── node-types.ts        TypeScript types only, no logic
│   ├── graph/
│   │   ├── bfs.ts               BFS reachability + cycle detection — O(V+E)
│   │   └── topological-sort.ts  Kahn's algorithm — O(V+E)
│   └── validation/
│       └── workflow-validator.ts Structural + per-node validation
├── mocks/
│   ├── handlers.ts              MSW v2 handlers (GET /automations, POST /simulate)
│   ├── browser.ts               Browser worker for development
│   └── server.ts                Node server for Vitest tests
├── hooks/
│   ├── useAutomations.ts        Fetch and cache automation actions
│   ├── useWorkflowKeyboard.ts   Delete, Ctrl+Z, Ctrl+Y shortcuts
│   └── useSimulation.ts         Simulation lifecycle with progressive display

tests/
└── unit/
    ├── bfs.test.ts              Graph algorithm tests
    ├── node-registry.test.ts    Registry validation tests
    └── workflow-validator.test.ts Workflow structure tests

.github/workflows/ci.yml        Lint -> Typecheck -> Vitest -> Build
```

---

## Features

### Core Requirements

- **Workflow Canvas** — React Flow with drag-and-drop from sidebar, snap-to-grid (16px), MiniMap, Controls
- **5 Custom Node Types** — Start, Task, Approval, Automated Step, End — all driven by ONE generic component
- **Node Configuration Forms** — Schema-driven form panel with text, textarea, select, date, number, toggle, and key-value pair fields
- **Mock API Layer** — MSW v2 intercepting `GET /api/automations` and `POST /api/simulate`
- **Workflow Sandbox** — Validates graph, simulates execution, displays animated step-by-step log
- **Cycle Detection** — BFS on every edge connection attempt with toast notification on rejection

### Bonus Features

- **Export / Import** — Download or upload workflow as JSON
- **Undo / Redo** — 50-step history via zundo temporal middleware (Ctrl+Z / Ctrl+Y)
- **MiniMap** — Color-coded by node type
- **Validation Errors on Nodes** — Red badge with error count and hover tooltip
- **Keyboard Shortcuts** — Delete node, Undo, Redo
- **CI Pipeline** — GitHub Actions: lint -> typecheck -> vitest -> build
- **35 Unit Tests** — Graph algorithms, Node Registry, Workflow Validator

---

## DSA Implementation

### BFS Cycle Detection — `src/lib/graph/bfs.ts`

On every edge connection, BFS runs from the **target** node using existing edges. If BFS can reach the **source** node, adding source → target would close a loop — the connection is rejected.

Time complexity: O(V + E)

### Kahn's Topological Sort — `src/lib/graph/topological-sort.ts`

Determines execution order in the sandbox simulation. Detects cycles as a side effect: if the sorted output contains fewer nodes than the input, a cycle exists and simulation is blocked.

Time complexity: O(V + E)

Both algorithms are implemented with step-by-step inline comments explaining what is happening at each stage.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict mode) |
| Canvas | @xyflow/react (React Flow v12) |
| State | Zustand + zundo (temporal middleware) |
| Styling | Tailwind CSS v4 |
| Mock API | MSW v2 (Mock Service Worker) |
| Icons | lucide-react |
| Notifications | sonner |
| Testing | Vitest + jsdom |
| CI | GitHub Actions |

---

## Test Results

```
Test Files  3 passed (3)
     Tests  35 passed (35)

 tests/unit/bfs.test.ts              9 tests — reachability and cycle detection
 tests/unit/node-registry.test.ts   20 tests — config shape, validation, simulation
 tests/unit/workflow-validator.test.ts 6 tests — structural integrity checks
```

---

## What I Would Add With More Time

- Playwright E2E tests — drag-drop flow, cycle rejection, full simulation run
- Storybook stories for WorkflowNode, NodeFormPanel, KVPairEditor
- Auto-layout using dagre or elkjs for automatic node positioning
- Node templates — pre-built workflow starters (onboarding, leave approval)
- Real SSE streaming — true Server-Sent Events for progressive simulation display
- Dark mode — full theme system with CSS custom properties
- Node version history — per-node change tracking with diff view
- Radix UI primitives — replace native selects and toggles with fully accessible components

---

## Design Rationale

**Single WorkflowNode component** — No StartNode.tsx, TaskNode.tsx, etc. One component reads from the registry. This eliminates code duplication and makes the system infinitely extensible without touching any existing file.

**Zustand over React Context** — Context causes unnecessary re-renders across the tree. Zustand selectors re-render only when the specific slice they subscribe to changes.

**MSW over static mocks** — MSW intercepts real fetch() calls at the network level. The same handlers run in the browser during development and in Vitest during CI — zero divergence between environments.

**No local form state** — All field changes write directly to Zustand. The store is the single source of truth. This eliminates synchronisation bugs between local component state and global workflow state.

---

Built as a case study submission for Tredence Studio — AI Agents Engineering Team.

The architecture prioritises extensibility over feature count: every decision was made to demonstrate how a senior engineer designs systems that scale without accumulating complexity.
