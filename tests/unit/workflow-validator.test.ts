/**
 * Unit tests for workflow validation.
 */

import { describe, it, expect } from 'vitest';
import { validateWorkflow } from '@/lib/validation/workflow-validator';
import { getDefaultData } from '@/lib/registry/node-registry';
import type { WorkflowNode, WorkflowEdge } from '@/lib/registry/node-types';

function makeNode(
  id: string,
  nodeType: 'start' | 'task' | 'approval' | 'auto' | 'end',
  overrides: Record<string, unknown> = {},
): WorkflowNode {
  return {
    id,
    type: 'workflow',
    position: { x: 0, y: 0 },
    data: { ...getDefaultData(nodeType), title: `Test ${nodeType}`, ...overrides },
  };
}

function makeEdge(source: string, target: string): WorkflowEdge {
  return { id: `e-${source}-${target}`, source, target };
}

describe('validateWorkflow', () => {
  it('reports empty workflow', () => {
    const result = validateWorkflow([], []);
    expect(result.valid).toBe(false);
    expect(result.errors[0].message).toContain('empty');
  });

  it('requires a Start node', () => {
    const nodes = [makeNode('1', 'task'), makeNode('2', 'end')];
    const result = validateWorkflow(nodes, [makeEdge('1', '2')]);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.message.includes('Start node'))).toBe(true);
  });

  it('requires at least one End node', () => {
    const nodes = [makeNode('1', 'start'), makeNode('2', 'task')];
    const result = validateWorkflow(nodes, [makeEdge('1', '2')]);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.message.includes('End node'))).toBe(true);
  });

  it('passes for a valid 3-node workflow', () => {
    const nodes = [
      makeNode('1', 'start'),
      makeNode('2', 'task'),
      makeNode('3', 'end'),
    ];
    const edges = [makeEdge('1', '2'), makeEdge('2', '3')];
    const result = validateWorkflow(nodes, edges);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('warns about orphaned nodes', () => {
    const nodes = [
      makeNode('1', 'start'),
      makeNode('2', 'task'),
      makeNode('3', 'end'),
      makeNode('4', 'task'), // orphan - not connected
    ];
    const edges = [makeEdge('1', '2'), makeEdge('2', '3')];
    const result = validateWorkflow(nodes, edges);
    expect(result.warnings.some((w) => w.nodeId === '4')).toBe(true);
  });

  it('rejects multiple Start nodes', () => {
    const nodes = [
      makeNode('1', 'start'),
      makeNode('2', 'start'),
      makeNode('3', 'end'),
    ];
    const result = validateWorkflow(nodes, [makeEdge('1', '3')]);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.message.includes('Only one Start'))).toBe(true);
  });
});
