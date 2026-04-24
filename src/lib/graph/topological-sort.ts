/**
 * Topological Sort — Kahn's Algorithm (BFS-based)
 *
 * Determines the execution order for workflow simulation.
 * Also detects cycles as a side effect: if the sorted output
 * contains fewer nodes than the input, a cycle exists.
 *
 * Time Complexity:  O(V + E)
 * Space Complexity: O(V + E) for adjacency list + in-degree map
 */

import type { WorkflowNode, WorkflowEdge } from '@/lib/registry/node-types';

/**
 * Performs a topological sort on a directed acyclic graph (DAG).
 *
 * Algorithm (Kahn's):
 * 1. Compute in-degree for every node (count of incoming edges).
 * 2. Enqueue all nodes with in-degree 0 (no dependencies).
 * 3. While the queue is non-empty:
 *    a. Dequeue node u, append to sorted result.
 *    b. For every outgoing edge u → v:
 *       - Decrement in-degree of v.
 *       - If in-degree of v becomes 0, enqueue v.
 * 4. If sorted result length < total nodes, a cycle exists → return null.
 *
 * @param nodes - All workflow nodes in the graph.
 * @param edges - All directed edges connecting the nodes.
 * @returns Topologically sorted array of nodes, or null if a cycle is detected.
 */
export function topologicalSort(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): WorkflowNode[] | null {
  // Build a lookup map: nodeId → WorkflowNode
  const nodeMap = new Map<string, WorkflowNode>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  // Step 1: Compute in-degree for every node
  const inDegree = new Map<string, number>();
  for (const node of nodes) {
    inDegree.set(node.id, 0);
  }
  for (const edge of edges) {
    const current = inDegree.get(edge.target) ?? 0;
    inDegree.set(edge.target, current + 1);
  }

  // Build adjacency list: source → [target, target, ...]
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    const neighbors = adjacency.get(edge.source);
    if (neighbors) {
      neighbors.push(edge.target);
    } else {
      adjacency.set(edge.source, [edge.target]);
    }
  }

  // Step 2: Enqueue all nodes with in-degree 0
  const queue: string[] = [];
  for (const [nodeId, degree] of inDegree.entries()) {
    if (degree === 0) {
      queue.push(nodeId);
    }
  }

  // Step 3: Process queue — BFS layer by layer
  const sorted: WorkflowNode[] = [];

  while (queue.length > 0) {
    // Dequeue the front node
    const currentId = queue.shift()!;
    const currentNode = nodeMap.get(currentId);

    if (currentNode) {
      sorted.push(currentNode);
    }

    // For every outgoing edge, decrement the target's in-degree
    const neighbors = adjacency.get(currentId);
    if (neighbors) {
      for (const neighborId of neighbors) {
        const newDegree = (inDegree.get(neighborId) ?? 1) - 1;
        inDegree.set(neighborId, newDegree);

        // If in-degree drops to 0, the node has no more unresolved dependencies
        if (newDegree === 0) {
          queue.push(neighborId);
        }
      }
    }
  }

  // Step 4: Cycle detection
  // If we couldn't sort all nodes, some are trapped in a cycle
  if (sorted.length < nodes.length) {
    return null; // Cycle detected
  }

  return sorted;
}
