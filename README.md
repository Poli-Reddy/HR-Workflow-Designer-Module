# HR Workflow Designer

> A React Flow canvas where each node type is defined by a single config object in the registry. Adding a new node type takes 15 minutes and zero new components.

A visual **HR Workflow Designer** module where an HR admin can create and test internal workflows such as **onboarding**, **leave approval**, or **document verification** — built as a functional prototype demonstrating React expertise, TypeScript discipline, and scalable architecture.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
open http://localhost:3000
```

---

## 🏗️ Architecture

### Core Design: NodeRegistry Pattern

The #1 architectural decision is the **NodeRegistry pattern** — a single object where each node type is fully described by a configuration schema.

```
┌──────────────────────────────────────────────────────────────┐
│                     NODE_CONFIGS                              │
│  Record<NodeType, NodeConfig>                                │
│                                                              │
│  Each entry defines:                                         │
│  • type, label, color, icon                                  │
│  • fields[] → drives the form panel automatically            │
│  • handles[] → React Flow source/target ports                │
│  • validate() → per-node validation                          │
│  • simulateStep() → sandbox simulation behavior              │
└──────────────────────────────────────────────────────────────┘
         │              │              │              │
         ▼              ▼              ▼              ▼
   WorkflowNode   NodeFormPanel   NodeSidebar    SandboxPanel
   (one generic   (schema-driven  (reads from    (uses registry
    component)     form renderer)   registry)     simulateStep)
```

**There are NO switch-cases or if-else chains per node type anywhere.** The canvas, form panel, sidebar, validator, and simulator all read from the single registry.

### 4 Key Decisions

| Decision | Why |
|---|---|
| **NodeRegistry** vs switch-case per node | Adding a new node type = 1 config object, 0 new components |
| **MSW** over json-server | Real network interception, works identically in dev and tests |
| **zundo** temporal middleware | 50-step undo/redo with zero custom code |
| **BFS cycle detection** on connect | Prevents invalid workflows at creation time, not post-hoc |

---

## 📁 Folder Structure

```
src/
├── app/
│   ├── layout.tsx               ← Root layout with Inter font + MSW
│   ├── page.tsx                 ← Three-panel WorkflowDesigner
│   ├── providers.tsx            ← MSW initialization
│   └── globals.css              ← Tailwind + custom animations
├── components/
│   ├── canvas/
│   │   └── WorkflowCanvas.tsx   ← React Flow with drag-drop + cycle detection
│   ├── nodes/
│   │   └── WorkflowNode.tsx     ← ONE generic node, reads from registry
│   ├── forms/
│   │   ├── NodeFormPanel.tsx    ← Schema-driven form (zero switch-cases)
│   │   ├── FieldRenderer.tsx    ← Maps FieldSchema types to UI primitives
│   │   └── KVPairEditor.tsx     ← Key-value pair editor component
│   ├── sidebar/
│   │   └── NodeSidebar.tsx      ← Draggable palette + undo/redo + export/import
│   └── sandbox/
│       └── SandboxPanel.tsx     ← Workflow testing with animated step log
├── stores/
│   └── workflow-store.ts        ← Zustand + zundo (50-step undo/redo)
├── lib/
│   ├── registry/
│   │   ├── node-registry.ts     ← THE source of truth — all 5 node configs
│   │   └── node-types.ts        ← TypeScript types only, no logic
│   ├── graph/
│   │   ├── bfs.ts               ← BFS reachability + cycle detection — O(V+E)
│   │   └── topological-sort.ts  ← Kahn's algorithm — O(V+E)
│   └── validation/
│       └── workflow-validator.ts ← Structural + per-node validation
├── mocks/
│   ├── handlers.ts              ← MSW v2 handlers (GET /automations, POST /simulate)
│   ├── browser.ts               ← Browser worker (development)
│   └── server.ts                ← Node server (Vitest tests)
├── hooks/
│   ├── useAutomations.ts        ← Fetch + cache automation actions
│   ├── useWorkflowKeyboard.ts   ← Delete, Ctrl+Z, Ctrl+Y shortcuts
│   └── useSimulation.ts         ← Simulation lifecycle + progressive display
└── types/                       ← Re-exports from node-types.ts

tests/
└── unit/
    ├── bfs.test.ts              ← Graph algorithm tests
    ├── node-registry.test.ts    ← Registry validation tests
    └── workflow-validator.test.ts ← Workflow structure tests

.github/workflows/ci.yml        ← Lint → Typecheck → Vitest → Build
```

---

## 🎯 Features Completed

### Core Requirements ✅

- **Workflow Canvas** — React Flow with drag-and-drop from sidebar, snap-to-grid (16px), MiniMap, Controls
- **5 Custom Node Types** — Start, Task, Approval, Automated Step, End — all driven by ONE generic component
- **Node Configuration Forms** — Schema-driven form panel with text, textarea, select, date, number, toggle, and key-value pair fields
- **Mock API Layer** — MSW v2 intercepting `GET /api/automations` and `POST /api/simulate`
- **Workflow Sandbox** — Validates graph, simulates execution, displays animated step-by-step log
- **Edge Management** — BFS cycle detection on connect with toast notification

### Bonus Features ✅

- **Export/Import** — Download/upload workflow as JSON
- **Undo/Redo** — 50-step history via zundo temporal middleware (Ctrl+Z / Ctrl+Y)
- **MiniMap** — Color-coded by node type
- **Validation Errors on Nodes** — Red badge with error count + hover tooltip
- **Keyboard Shortcuts** — Delete node, Undo, Redo
- **CI Pipeline** — GitHub Actions: lint → typecheck → vitest → build
- **Unit Tests** — BFS algorithms, Node Registry, Workflow Validator

---

## 🧠 DSA Showcase

### BFS Cycle Detection (`src/lib/graph/bfs.ts`)
On every edge connection, BFS runs from the target node. If it can reach the source, adding the edge would create a cycle → connection is rejected.

### Kahn's Topological Sort (`src/lib/graph/topological-sort.ts`)
Determines execution order in sandbox simulation. Detects cycles as a side effect (if sorted output < input nodes, cycle exists).

Both algorithms are **O(V + E)** with inline comments explaining each step.

---

## 🛠️ Tech Stack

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

## 📋 What I'd Add With More Time

- **Playwright E2E tests** — drag-drop flow, cycle rejection, full simulation
- **Storybook** — stories for WorkflowNode, NodeFormPanel, KVPairEditor
- **Auto-layout** — dagre/elk-based automatic node positioning
- **Node templates** — pre-built workflow templates (onboarding, leave approval)
- **SSE streaming** — real Server-Sent Events for progressive simulation display
- **Dark mode** — full theme system with CSS custom properties
- **Node version history** — track changes per node with diff view
- **Radix UI primitives** — replace native selects/toggles with accessible Radix components

---

## 🎨 Design Decisions

1. **Single WorkflowNode component** — No `StartNode.tsx`, `TaskNode.tsx`, etc. One component reads from the registry. This eliminates code duplication and makes the system infinitely extensible.

2. **Zustand over Context** — React Context causes unnecessary re-renders. Zustand selectors re-render only when the selected slice changes.

3. **MSW over static mocks** — MSW intercepts real `fetch()` calls at the network level. The same handlers work in the browser and in tests, ensuring consistency.

4. **No local form state** — All field changes write directly to Zustand. The store is the single source of truth. This eliminates sync bugs between local state and global state.

---

## 👤 Author

Built as a case study submission for **Tredence Studio — AI Agents Engineering Team**.

The architecture prioritizes **extensibility over features**: every design decision was made to demonstrate how a senior engineer thinks about systems that need to scale.
