/**
 * WorkflowCanvas — React Flow canvas with drag-and-drop, cycle detection,
 * and node/edge management.
 *
 * All custom nodes are registered under one key ('workflow') that maps to
 * the generic WorkflowNode component. The NodeRegistry handles differentiation.
 */

'use client';

import { useCallback, useRef, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Connection,
  type NodeTypes,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { WorkflowNodeMemo } from '@/components/nodes/WorkflowNode';
import { useWorkflowStore } from '@/stores/workflow-store';
import { useWorkflowKeyboard } from '@/hooks/useWorkflowKeyboard';
import { wouldCreateCycle } from '@/lib/graph/bfs';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import type { NodeType, WorkflowEdge, WorkflowNode } from '@/lib/registry/node-types';
import { toast } from 'sonner';

/* ------------------------------------------------------------------ */
/*  Node type registration                                             */
/* ------------------------------------------------------------------ */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeTypes: NodeTypes = {
  workflow: WorkflowNodeMemo as any, // eslint-disable-line @typescript-eslint/no-explicit-any
};

/* ------------------------------------------------------------------ */
/*  Canvas Component                                                   */
/* ------------------------------------------------------------------ */

export function WorkflowCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const reactFlowInstance = useRef<any>(null);

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const addNode = useWorkflowStore((s) => s.addNode);
  const addEdge = useWorkflowStore((s) => s.addEdge);
  const deleteEdge = useWorkflowStore((s) => s.deleteEdge);
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);

  // Keyboard shortcuts (Delete, Ctrl+Z, Ctrl+Y)
  useWorkflowKeyboard();

  /* ── React Flow instance ─────────────────────────────────────────── */

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onInit = useCallback((instance: any) => {
    reactFlowInstance.current = instance;
  }, []);

  /* ── Drag & Drop from sidebar ────────────────────────────────────── */

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();

      const type = e.dataTransfer.getData('application/reactflow-type') as NodeType;
      if (!type || !NODE_CONFIGS[type]) return;

      const instance = reactFlowInstance.current;
      if (!instance || !reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = instance.screenToFlowPosition({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });

      addNode(type, position);
    },
    [addNode],
  );

  /* ── Edge connection with cycle detection ────────────────────────── */

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      // BFS cycle detection: check if target can already reach source
      if (wouldCreateCycle(connection.source, connection.target, edges)) {
        toast.error('Connecting here would create a cycle', {
          description: 'Workflows must be acyclic (DAG). Remove an existing connection first.',
          duration: 4000,
        });
        return;
      }

      const newEdge: WorkflowEdge = {
        id: `e-${connection.source}-${connection.target}`,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle ?? undefined,
        targetHandle: connection.targetHandle ?? undefined,
        animated: true,
      };

      addEdge(newEdge);
    },
    [edges, addEdge],
  );

  /* ── Node & Edge click handlers ──────────────────────────────────── */

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: { id: string }) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode],
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const onEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: { id: string }) => {
      deleteEdge(edge.id);
    },
    [deleteEdge],
  );

  /* ── Node position updates ──────────────────────────────────────── */

  const onNodeDragStop = useCallback(
    (_event: React.MouseEvent, node: { id: string; position: { x: number; y: number } }) => {
      const updated = nodes.map((n) =>
        n.id === node.id ? { ...n, position: node.position } : n,
      );
      onNodesChange(updated as WorkflowNode[]);
    },
    [nodes, onNodesChange],
  );

  /* ── MiniMap node color ──────────────────────────────────────────── */

  const miniMapNodeColor = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (node: any) => {
      const nodeType = node?.data?.nodeType as NodeType | undefined;
      if (!nodeType) return '#94a3b8';
      const colorMap: Record<NodeType, string> = {
        start: '#10b981',
        task: '#3b82f6',
        approval: '#8b5cf6',
        auto: '#f59e0b',
        end: '#475569',
      };
      return colorMap[nodeType] ?? '#94a3b8';
    },
    [],
  );

  /* ── React Flow edges with styling ───────────────────────────────── */

  const styledEdges = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        style: { stroke: '#94a3b8', strokeWidth: 2 },
        type: 'smoothstep' as const,
      })),
    [edges],
  );

  return (
    <div ref={reactFlowWrapper} className="h-full w-full">
      <ReactFlow
        nodes={nodes as any[]} // eslint-disable-line @typescript-eslint/no-explicit-any
        edges={styledEdges as any[]} // eslint-disable-line @typescript-eslint/no-explicit-any
        nodeTypes={nodeTypes}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onEdgeClick={onEdgeClick}
        onNodeDragStop={onNodeDragStop}
        snapToGrid
        snapGrid={[16, 16]}
        fitView
        deleteKeyCode={null}
        className="bg-gray-50"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#d1d5db"
        />
        <Controls
          className="!bg-white !border !border-gray-200 !rounded-xl !shadow-lg"
        />
        <MiniMap
          nodeColor={miniMapNodeColor}
          maskColor="rgba(0,0,0,0.08)"
          className="!bg-white !border !border-gray-200 !rounded-xl !shadow-lg"
        />
      </ReactFlow>
    </div>
  );
}
