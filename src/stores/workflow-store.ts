/**
 * Workflow Store — Zustand + zundo temporal middleware
 *
 * Single source of truth for:
 * - All workflow nodes and edges
 * - Currently selected node
 * - Node-level validation errors
 *
 * zundo provides 50-step undo/redo out of the box.
 * Selectors avoid unnecessary re-renders.
 */

import { create } from 'zustand';
import { temporal } from 'zundo';
import type {
  WorkflowNode,
  WorkflowEdge,
  NodeType,
  NodeData,
  ValidationError,
} from '@/lib/registry/node-types';
import { getDefaultData } from '@/lib/registry/node-registry';

/* ------------------------------------------------------------------ */
/*  State Shape                                                        */
/* ------------------------------------------------------------------ */

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;

  // Actions
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: WorkflowEdge) => void;
  deleteEdge: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  onNodesChange: (changes: WorkflowNode[]) => void;
  setNodeErrors: (id: string, errors: ValidationError[]) => void;
  loadWorkflow: (data: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }) => void;
  clearWorkflow: () => void;
}

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */

export const useWorkflowStore = create<WorkflowState>()(
  temporal(
    (set) => ({
      nodes: [],
      edges: [],
      selectedNodeId: null,

      addNode: (type: NodeType, position: { x: number; y: number }) =>
        set((state) => ({
          nodes: [
            ...state.nodes,
            {
              id: crypto.randomUUID(),
              type: 'workflow',
              position,
              data: getDefaultData(type),
            },
          ],
        })),

      updateNodeData: (id: string, data: Partial<NodeData>) =>
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === id ? { ...n, data: { ...n.data, ...data } } : n,
          ),
        })),

      deleteNode: (id: string) =>
        set((state) => ({
          nodes: state.nodes.filter((n) => n.id !== id),
          edges: state.edges.filter(
            (e) => e.source !== id && e.target !== id,
          ),
          selectedNodeId:
            state.selectedNodeId === id ? null : state.selectedNodeId,
        })),

      addEdge: (edge: WorkflowEdge) =>
        set((state) => ({
          edges: [...state.edges, edge],
        })),

      deleteEdge: (id: string) =>
        set((state) => ({
          edges: state.edges.filter((e) => e.id !== id),
        })),

      setSelectedNode: (id: string | null) =>
        set({ selectedNodeId: id }),

      onNodesChange: (updatedNodes: WorkflowNode[]) =>
        set({ nodes: updatedNodes }),

      setNodeErrors: (id: string, errors: ValidationError[]) =>
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === id ? { ...n, data: { ...n.data, errors } } : n,
          ),
        })),

      loadWorkflow: (data: {
        nodes: WorkflowNode[];
        edges: WorkflowEdge[];
      }) =>
        set({
          nodes: data.nodes,
          edges: data.edges,
          selectedNodeId: null,
        }),

      clearWorkflow: () =>
        set({ nodes: [], edges: [], selectedNodeId: null }),
    }),
    { limit: 50 },
  ),
);

/* ------------------------------------------------------------------ */
/*  Selectors (memoized, avoid full-store re-renders)                  */
/* ------------------------------------------------------------------ */

export const useSelectedNode = (): WorkflowNode | null =>
  useWorkflowStore((s) =>
    s.nodes.find((n) => n.id === s.selectedNodeId) ?? null,
  );

export const useNodes = (): WorkflowNode[] =>
  useWorkflowStore((s) => s.nodes);

export const useEdges = (): WorkflowEdge[] =>
  useWorkflowStore((s) => s.edges);

export const useSelectedNodeId = (): string | null =>
  useWorkflowStore((s) => s.selectedNodeId);
