/**
 * BFS Graph Utilities
 *
 * Standard Breadth-First Search implementations used for:
 * - Reachability checks (orphan detection)
 * - Cycle detection on edge connection
 *
 * Time Complexity: O(V + E) for both operations.
 * Space Complexity: O(V) for the visited set and queue.
 */

import type { WorkflowEdge } from '@/lib/registry/node-types';

/* ------------------------------------------------------------------ */
/*  BFS Reachability                                                   */
/* ------------------------------------------------------------------ */

/**
 * Standard BFS traversal from a start node in a directed graph.
 *
 * Given a starting node ID and a set of directed edges, returns
 * the set of all node IDs reachable from that start node by
 * following edge directions (source → target).
 *
 * Algorithm:
 * 1. Initialize a queue with the start node.
 * 2. While the queue is non-empty:
 *    a. Dequeue the front node.
 *    b. For every outgoing edge from that node, if the target
 *       hasn't been visited, mark it visited and enqueue it.
 * 3. Return the visited set.
 *
 * @param startId  - The node ID to begin traversal from.
 * @param edges    - Array of directed edges in the graph.
 * @returns A Set containing all node IDs reachable from startId.
 */
export function bfsReachable(
  startId: string,
  edges: WorkflowEdge[],
): Set<string> {
  // Build an adjacency list: source → [target, target, ...]
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    const neighbors = adjacency.get(edge.source);
    if (neighbors) {
      neighbors.push(edge.target);
    } else {
      adjacency.set(edge.source, [edge.target]);
    }
  }

  // BFS traversal
  const visited = new Set<string>();
  const queue: string[] = [startId];
  visited.add(startId);

  while (queue.length > 0) {
    // Dequeue the front node
    const current = queue.shift()!;

    // Explore all outgoing neighbors
    const neighbors = adjacency.get(current);
    if (neighbors) {
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
  }

  return visited;
}

/* ------------------------------------------------------------------ */
/*  Cycle Detection (on new edge)                                      */
/* ------------------------------------------------------------------ */

/**
 * Checks whether adding a directed edge source → target would
 * create a cycle in the graph.
 *
 * Algorithm:
 * Run BFS starting from the *target* node using the existing edges.
 * If the BFS can reach the *source* node, then adding source → target
 * would close a loop (source → ... → target → source).
 *
 * This is O(V + E) and is called on every onConnect event in the
 * canvas to prevent the user from creating cyclic workflows.
 *
 * @param source - The proposed edge's source node ID.
 * @param target - The proposed edge's target node ID.
 * @param edges  - The current set of edges in the graph.
 * @returns true if the new edge would create a cycle.
 */
export function wouldCreateCycle(
  source: string,
  target: string,
  edges: WorkflowEdge[],
): boolean {
  // If source === target, it's a trivial self-loop → cycle
  if (source === target) return true;

  // BFS from target: can we reach source through existing edges?
  const reachableFromTarget = bfsReachable(target, edges);

  // If source is reachable from target, adding source→target closes a cycle
  return reachableFromTarget.has(source);
}
