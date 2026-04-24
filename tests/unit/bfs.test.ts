/**
 * Unit tests for BFS graph utilities.
 *
 * Tests cover:
 * - bfsReachable: reachability in connected/disconnected graphs
 * - wouldCreateCycle: self-loops, linear chains, triangle cycles
 */

import { describe, it, expect } from 'vitest';
import { bfsReachable, wouldCreateCycle } from '@/lib/graph/bfs';
import type { WorkflowEdge } from '@/lib/registry/node-types';

function edge(source: string, target: string): WorkflowEdge {
  return {
    id: `e-${source}-${target}`,
    source,
    target,
  };
}

describe('bfsReachable', () => {
  it('returns only the start node when there are no edges', () => {
    const result = bfsReachable('A', []);
    expect(result).toEqual(new Set(['A']));
  });

  it('finds all nodes in a linear chain A → B → C → D', () => {
    const edges = [edge('A', 'B'), edge('B', 'C'), edge('C', 'D')];
    const result = bfsReachable('A', edges);
    expect(result).toEqual(new Set(['A', 'B', 'C', 'D']));
  });

  it('does not include unreachable nodes', () => {
    const edges = [edge('A', 'B'), edge('C', 'D')];
    const result = bfsReachable('A', edges);
    expect(result).toEqual(new Set(['A', 'B']));
    expect(result.has('C')).toBe(false);
    expect(result.has('D')).toBe(false);
  });

  it('handles branching graphs', () => {
    const edges = [edge('A', 'B'), edge('A', 'C'), edge('B', 'D'), edge('C', 'D')];
    const result = bfsReachable('A', edges);
    expect(result).toEqual(new Set(['A', 'B', 'C', 'D']));
  });
});

describe('wouldCreateCycle', () => {
  it('detects a self-loop', () => {
    expect(wouldCreateCycle('A', 'A', [])).toBe(true);
  });

  it('returns false for a simple linear chain (no cycle)', () => {
    const edges = [edge('A', 'B'), edge('B', 'C')];
    // Adding C → D would NOT create a cycle
    expect(wouldCreateCycle('C', 'D', edges)).toBe(false);
  });

  it('detects a simple cycle A → B → C → A', () => {
    const edges = [edge('A', 'B'), edge('B', 'C')];
    // Adding C → A would create a cycle: A → B → C → A
    expect(wouldCreateCycle('C', 'A', edges)).toBe(true);
  });

  it('detects a cycle of 3 nodes', () => {
    const edges = [edge('X', 'Y'), edge('Y', 'Z')];
    // Adding Z → X closes the loop
    expect(wouldCreateCycle('Z', 'X', edges)).toBe(true);
  });

  it('returns false when edges exist but no cycle would form', () => {
    const edges = [edge('A', 'B'), edge('A', 'C'), edge('B', 'D')];
    // Adding C → D doesn't create a cycle (D has no path back to C)
    expect(wouldCreateCycle('C', 'D', edges)).toBe(false);
  });
});
