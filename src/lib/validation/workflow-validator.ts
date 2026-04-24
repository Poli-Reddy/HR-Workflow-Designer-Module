/**
 * Workflow Validator
 *
 * Validates the entire workflow graph for structural integrity
 * and per-node data completeness.
 *
 * Checks:
 * 1. Exactly one Start node exists.
 * 2. At least one End node exists.
 * 3. No orphaned nodes (every non-start node is reachable from start).
 * 4. No cycles (via topological sort).
 * 5. Every node passes its registry-defined validate() function.
 */

import type {
  WorkflowNode,
  WorkflowEdge,
  WorkflowError,
  NodeType,
} from '@/lib/registry/node-types';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import { bfsReachable } from '@/lib/graph/bfs';
import { topologicalSort } from '@/lib/graph/topological-sort';

export interface WorkflowValidationResult {
  valid: boolean;
  errors: WorkflowError[];
  warnings: WorkflowError[];
}

/**
 * Validates the complete workflow graph.
 */
export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): WorkflowValidationResult {
  const errors: WorkflowError[] = [];
  const warnings: WorkflowError[] = [];

  if (nodes.length === 0) {
    errors.push({ message: 'Workflow is empty — add at least one node', severity: 'error' });
    return { valid: false, errors, warnings };
  }

  // 1. Exactly one Start node
  const startNodes = nodes.filter(
    (n) => (n.data.nodeType as NodeType) === 'start',
  );
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node', severity: 'error' });
  } else if (startNodes.length > 1) {
    errors.push({
      message: `Only one Start node allowed (found ${startNodes.length})`,
      severity: 'error',
    });
  }

  // 2. At least one End node
  const endNodes = nodes.filter(
    (n) => (n.data.nodeType as NodeType) === 'end',
  );
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node', severity: 'error' });
  }

  // 3. Reachability — every non-start node must be reachable from Start
  if (startNodes.length === 1) {
    const reachable = bfsReachable(startNodes[0].id, edges);
    for (const node of nodes) {
      if (!reachable.has(node.id)) {
        warnings.push({
          nodeId: node.id,
          message: `Node "${node.data.title || node.data.nodeType}" is not reachable from Start`,
          severity: 'warning',
        });
      }
    }
  }

  // 4. Cycle detection via topological sort
  const sorted = topologicalSort(nodes, edges);
  if (sorted === null) {
    errors.push({
      message: 'Workflow contains a cycle — remove circular connections',
      severity: 'error',
    });
  }

  // 5. Per-node validation using registry
  for (const node of nodes) {
    const nodeType = node.data.nodeType as NodeType;
    const config = NODE_CONFIGS[nodeType];
    if (config) {
      const nodeErrors = config.validate(node.data);
      for (const err of nodeErrors) {
        errors.push({
          nodeId: node.id,
          message: `${config.label}: ${err.message}`,
          severity: err.severity,
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
