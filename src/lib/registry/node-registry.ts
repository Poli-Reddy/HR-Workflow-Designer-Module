/**
 * NodeRegistry — THE source of truth for every node type.
 *
 * Adding a new node type means adding one entry here.
 * No new components. No conditional logic changes anywhere else.
 *
 * This is the architectural pattern that makes the entire system scalable:
 * the canvas, form panel, sidebar, validator, and simulator all read from
 * this single registry instead of maintaining parallel switch-cases.
 */

import {
  Play,
  ClipboardList,
  ShieldCheck,
  Zap,
  FlagTriangleRight,
} from 'lucide-react';
import { Position } from '@xyflow/react';

import type {
  NodeConfig,
  NodeData,
  NodeType,
  ValidationError,
  SimStepResult,
  SimContext,
} from './node-types';

/* ------------------------------------------------------------------ */
/*  Helper: required-field validator                                    */
/* ------------------------------------------------------------------ */

function requiredField(
  data: NodeData,
  key: string,
  label: string,
): ValidationError | null {
  const value = data[key];
  if (value === undefined || value === null || value === '') {
    return { field: key, message: `${label} is required`, severity: 'error' };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  Default simulation logic per node type                             */
/* ------------------------------------------------------------------ */

function simSuccess(title: string, message: string): SimStepResult {
  return {
    status: 'success',
    message,
    duration: Math.floor(Math.random() * 800) + 200,
  };
}

/* ------------------------------------------------------------------ */
/*  Registry                                                           */
/* ------------------------------------------------------------------ */

export const NODE_CONFIGS: Record<NodeType, NodeConfig> = {
  /* ── Start Node ─────────────────────────────────────────────────── */
  start: {
    type: 'start',
    label: 'Start',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-500',
    borderColor: 'border-emerald-500',
    icon: Play,
    fields: [
      {
        key: 'title',
        label: 'Workflow title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Employee Onboarding',
      },
      { key: 'metadata', label: 'Metadata', type: 'kv-pairs' },
    ],
    handles: [{ type: 'source', position: Position.Bottom, id: 'out' }],

    validate(data: NodeData): ValidationError[] {
      const errors: ValidationError[] = [];
      const r = requiredField(data, 'title', 'Workflow title');
      if (r) errors.push(r);
      return errors;
    },

    simulateStep(data: NodeData, _ctx: SimContext): SimStepResult {
      return simSuccess(
        data.title ?? 'Start',
        `Workflow "${data.title ?? 'Untitled'}" initiated`,
      );
    },
  },

  /* ── Task Node ──────────────────────────────────────────────────── */
  task: {
    type: 'task',
    label: 'Task',
    color: 'bg-blue-500',
    textColor: 'text-blue-500',
    borderColor: 'border-blue-500',
    icon: ClipboardList,
    fields: [
      {
        key: 'title',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Collect employee documents',
      },
      {
        key: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Describe the task...',
      },
      {
        key: 'assignee',
        label: 'Assignee',
        type: 'text',
        placeholder: 'e.g. HR Coordinator',
      },
      { key: 'dueDate', label: 'Due date', type: 'date' },
      { key: 'customFields', label: 'Custom fields', type: 'kv-pairs' },
    ],
    handles: [
      { type: 'target', position: Position.Top, id: 'in' },
      { type: 'source', position: Position.Bottom, id: 'out' },
    ],

    validate(data: NodeData): ValidationError[] {
      const errors: ValidationError[] = [];
      const r = requiredField(data, 'title', 'Title');
      if (r) errors.push(r);
      return errors;
    },

    simulateStep(data: NodeData, _ctx: SimContext): SimStepResult {
      const assignee = (data.assignee as string) || 'Unassigned';
      return simSuccess(
        data.title ?? 'Task',
        `Task "${data.title}" assigned to ${assignee}`,
      );
    },
  },

  /* ── Approval Node ──────────────────────────────────────────────── */
  approval: {
    type: 'approval',
    label: 'Approval',
    color: 'bg-violet-500',
    textColor: 'text-violet-500',
    borderColor: 'border-violet-500',
    icon: ShieldCheck,
    fields: [
      {
        key: 'title',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Manager sign-off',
      },
      {
        key: 'approverRole',
        label: 'Approver role',
        type: 'select',
        options: ['Manager', 'HRBP', 'Director', 'VP'],
      },
      {
        key: 'autoApproveThreshold',
        label: 'Auto-approve threshold',
        type: 'number',
        placeholder: 'e.g. 5000',
      },
    ],
    handles: [
      { type: 'target', position: Position.Top, id: 'in' },
      { type: 'source', position: Position.Bottom, id: 'out' },
    ],

    validate(data: NodeData): ValidationError[] {
      const errors: ValidationError[] = [];
      const r = requiredField(data, 'title', 'Title');
      if (r) errors.push(r);
      return errors;
    },

    simulateStep(data: NodeData, _ctx: SimContext): SimStepResult {
      const role = (data.approverRole as string) || 'Manager';
      const threshold = data.autoApproveThreshold as number | undefined;
      if (threshold && threshold > 0) {
        return {
          status: 'warning',
          message: `Auto-approved (threshold: ${threshold}) — ${role} notified`,
          duration: Math.floor(Math.random() * 300) + 100,
        };
      }
      return simSuccess(
        data.title ?? 'Approval',
        `Pending approval from ${role}... Approved ✓`,
      );
    },
  },

  /* ── Automated Step Node ────────────────────────────────────────── */
  auto: {
    type: 'auto',
    label: 'Automated Step',
    color: 'bg-amber-500',
    textColor: 'text-amber-500',
    borderColor: 'border-amber-500',
    icon: Zap,
    fields: [
      {
        key: 'title',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Send welcome email',
      },
      {
        key: 'actionId',
        label: 'Action',
        type: 'select',
        options: [], // populated async from GET /api/automations
      },
      {
        key: 'params',
        label: 'Action parameters',
        type: 'kv-pairs',
        dependsOn: { field: 'actionId', value: '*' },
      },
    ],
    handles: [
      { type: 'target', position: Position.Top, id: 'in' },
      { type: 'source', position: Position.Bottom, id: 'out' },
    ],

    validate(data: NodeData): ValidationError[] {
      const errors: ValidationError[] = [];
      const r = requiredField(data, 'title', 'Title');
      if (r) errors.push(r);
      if (!data.actionId) {
        errors.push({
          field: 'actionId',
          message: 'An action must be selected',
          severity: 'error',
        });
      }
      return errors;
    },

    simulateStep(data: NodeData, _ctx: SimContext): SimStepResult {
      const actionId = (data.actionId as string) || 'unknown';
      return simSuccess(
        data.title ?? 'Auto',
        `Executed automated action: ${actionId}`,
      );
    },
  },

  /* ── End Node ───────────────────────────────────────────────────── */
  end: {
    type: 'end',
    label: 'End',
    color: 'bg-slate-600',
    textColor: 'text-slate-600',
    borderColor: 'border-slate-600',
    icon: FlagTriangleRight,
    fields: [
      {
        key: 'endMessage',
        label: 'End message',
        type: 'text',
        placeholder: 'e.g. Onboarding complete',
      },
      { key: 'showSummary', label: 'Show summary', type: 'toggle' },
    ],
    handles: [{ type: 'target', position: Position.Top, id: 'in' }],

    validate(_data: NodeData): ValidationError[] {
      // End node has no required fields
      return [];
    },

    simulateStep(data: NodeData, _ctx: SimContext): SimStepResult {
      const msg = (data.endMessage as string) || 'Workflow completed';
      return simSuccess(data.title ?? 'End', msg);
    },
  },
};

/* ------------------------------------------------------------------ */
/*  Convenience helpers                                                */
/* ------------------------------------------------------------------ */

/** All node types in rendering / sidebar order. */
export const NODE_TYPE_LIST: NodeType[] = [
  'start',
  'task',
  'approval',
  'auto',
  'end',
];

/** Build default NodeData for a given type (empty fields). */
export function getDefaultData(type: NodeType): NodeData {
  const config = NODE_CONFIGS[type];
  const data: NodeData = { nodeType: type };

  for (const field of config.fields) {
    switch (field.type) {
      case 'toggle':
        data[field.key] = false;
        break;
      case 'kv-pairs':
        data[field.key] = [];
        break;
      case 'number':
        data[field.key] = undefined;
        break;
      default:
        data[field.key] = '';
    }
  }

  return data;
}
