/**
 * Unit tests for the Node Registry.
 *
 * Validates that every registered node type:
 * - Has all required config properties
 * - validate() catches missing required fields
 * - validate() passes for complete data
 */

import { describe, it, expect } from 'vitest';
import { NODE_CONFIGS, NODE_TYPE_LIST, getDefaultData } from '@/lib/registry/node-registry';
import type { NodeType } from '@/lib/registry/node-types';

describe('NodeRegistry', () => {
  it('defines all 5 node types', () => {
    expect(NODE_TYPE_LIST).toHaveLength(5);
    expect(NODE_TYPE_LIST).toEqual(['start', 'task', 'approval', 'auto', 'end']);
  });

  it.each(NODE_TYPE_LIST)('%s has all required config properties', (type: NodeType) => {
    const config = NODE_CONFIGS[type];
    expect(config).toBeDefined();
    expect(config.type).toBe(type);
    expect(config.label).toBeTruthy();
    expect(config.color).toBeTruthy();
    expect(config.icon).toBeDefined();
    expect(Array.isArray(config.fields)).toBe(true);
    expect(Array.isArray(config.handles)).toBe(true);
    expect(typeof config.validate).toBe('function');
    expect(typeof config.simulateStep).toBe('function');
  });

  it('start node has only source handle', () => {
    const config = NODE_CONFIGS.start;
    expect(config.handles).toHaveLength(1);
    expect(config.handles[0].type).toBe('source');
  });

  it('end node has only target handle', () => {
    const config = NODE_CONFIGS.end;
    expect(config.handles).toHaveLength(1);
    expect(config.handles[0].type).toBe('target');
  });

  it('task/approval/auto nodes have both source and target handles', () => {
    for (const type of ['task', 'approval', 'auto'] as NodeType[]) {
      const config = NODE_CONFIGS[type];
      const types = config.handles.map((h) => h.type);
      expect(types).toContain('source');
      expect(types).toContain('target');
    }
  });

  describe('validate() catches missing required fields', () => {
    it('start node requires title', () => {
      const data = getDefaultData('start');
      data.title = '';
      const errors = NODE_CONFIGS.start.validate(data);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].field).toBe('title');
    });

    it('task node requires title', () => {
      const data = getDefaultData('task');
      data.title = '';
      const errors = NODE_CONFIGS.task.validate(data);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('auto node requires title and actionId', () => {
      const data = getDefaultData('auto');
      data.title = '';
      data.actionId = '';
      const errors = NODE_CONFIGS.auto.validate(data);
      expect(errors.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('validate() passes for complete data', () => {
    it('start node with title passes', () => {
      const data = getDefaultData('start');
      data.title = 'Employee Onboarding';
      const errors = NODE_CONFIGS.start.validate(data);
      expect(errors).toHaveLength(0);
    });

    it('task node with title passes', () => {
      const data = getDefaultData('task');
      data.title = 'Collect Documents';
      const errors = NODE_CONFIGS.task.validate(data);
      expect(errors).toHaveLength(0);
    });

    it('end node always passes (no required fields)', () => {
      const data = getDefaultData('end');
      const errors = NODE_CONFIGS.end.validate(data);
      expect(errors).toHaveLength(0);
    });
  });

  describe('simulateStep()', () => {
    it.each(NODE_TYPE_LIST)('%s produces a valid SimStepResult', (type: NodeType) => {
      const data = getDefaultData(type);
      data.title = 'Test Node';
      if (type === 'auto') data.actionId = 'send_email';
      const result = NODE_CONFIGS[type].simulateStep(data, { stepIndex: 0, totalSteps: 1 });
      expect(['success', 'warning', 'error']).toContain(result.status);
      expect(result.message).toBeTruthy();
      expect(typeof result.duration).toBe('number');
    });
  });
});
