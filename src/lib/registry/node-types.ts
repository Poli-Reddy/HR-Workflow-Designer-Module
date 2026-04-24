/**
 * Core type definitions for the HR Workflow Designer.
 *
 * These types form the backbone of the NodeRegistry pattern:
 * every node type is fully described by a single NodeConfig object,
 * so adding a new node type never requires touching component code.
 */

import type { ComponentType } from 'react';
import type { Position } from '@xyflow/react';

/* ------------------------------------------------------------------ */
/*  Enums & Literals                                                   */
/* ------------------------------------------------------------------ */

/** Discriminated union of all supported workflow node types. */
export type NodeType = 'start' | 'task' | 'approval' | 'auto' | 'end';

/** Field types supported by the schema-driven form renderer. */
export type FieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'date'
  | 'number'
  | 'toggle'
  | 'kv-pairs';

/** Simulation step outcome. */
export type SimStatus = 'success' | 'warning' | 'error';

/** Validation severity. */
export type Severity = 'error' | 'warning';

/* ------------------------------------------------------------------ */
/*  Field Schema (drives the form panel)                               */
/* ------------------------------------------------------------------ */

export interface FieldSchema {
  /** Unique key used as the property name in NodeData. */
  key: string;
  /** Human-readable label rendered next to the input. */
  label: string;
  /** Determines which input primitive FieldRenderer uses. */
  type: FieldType;
  /** If true the field is validated as non-empty. */
  required?: boolean;
  /** Static options for 'select' fields. */
  options?: string[];
  /**
   * Conditional visibility.
   * `value: '*'` means "show when the dependent field has any truthy value".
   */
  dependsOn?: { field: string; value: string };
  /** Placeholder text for text-based inputs. */
  placeholder?: string;
}

/* ------------------------------------------------------------------ */
/*  Handle Config (React Flow source / target ports)                   */
/* ------------------------------------------------------------------ */

export interface HandleConfig {
  type: 'source' | 'target';
  position: Position;
  id: string;
}

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

export interface ValidationError {
  field?: string;
  message: string;
  severity: Severity;
}

export interface WorkflowError {
  nodeId?: string;
  message: string;
  severity: Severity;
}

/* ------------------------------------------------------------------ */
/*  Simulation                                                         */
/* ------------------------------------------------------------------ */

export interface SimContext {
  stepIndex: number;
  totalSteps: number;
}

export interface SimStepResult {
  status: SimStatus;
  message: string;
  duration: number; // milliseconds
}

export interface SimLogEntry {
  step: number;
  nodeId: string;
  nodeType: NodeType;
  title: string;
  status: SimStatus;
  message: string;
  duration: number;
}

/* ------------------------------------------------------------------ */
/*  Node & Edge data models                                            */
/* ------------------------------------------------------------------ */

/** Key-value pair used by the kv-pairs field type. */
export interface KVPair {
  key: string;
  value: string;
}

/**
 * Runtime data stored inside each React Flow node.
 * `nodeType` discriminates the registry lookup.
 */
export interface NodeData extends Record<string, unknown> {
  nodeType: NodeType;
  title?: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  customFields?: KVPair[];
  metadata?: KVPair[];
  approverRole?: string;
  autoApproveThreshold?: number;
  actionId?: string;
  params?: KVPair[];
  endMessage?: string;
  showSummary?: boolean;
  errors?: ValidationError[];
}

/** A node on the React Flow canvas. */
export interface WorkflowNode {
  id: string;
  type: string; // always 'workflow' — the registry differentiates via data.nodeType
  position: { x: number; y: number };
  data: NodeData;
  selected?: boolean;
}

/** An edge connecting two nodes. */
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
  style?: Record<string, unknown>;
}

/* ------------------------------------------------------------------ */
/*  Node Config (the registry entry)                                   */
/* ------------------------------------------------------------------ */

export interface NodeConfig {
  /** Discriminator — matches NodeType literal. */
  type: NodeType;
  /** Display label shown in sidebar cards and node headers. */
  label: string;
  /** Tailwind background class for the colored header bar. */
  color: string;
  /** Tailwind text class for accents. */
  textColor: string;
  /** Tailwind border class for selection ring. */
  borderColor: string;
  /** lucide-react icon component, rendered at 20 px. */
  icon: ComponentType<{ className?: string; size?: number }>;
  /** Schema that drives the NodeFormPanel — zero switch-cases. */
  fields: FieldSchema[];
  /** React Flow handle definitions (source/target ports). */
  handles: HandleConfig[];
  /** Per-node validation — returns errors for incomplete / invalid data. */
  validate: (data: NodeData) => ValidationError[];
  /** Sandbox simulation — produces one step result per node. */
  simulateStep: (data: NodeData, ctx: SimContext) => SimStepResult;
}

/* ------------------------------------------------------------------ */
/*  Automation (fetched from mock API)                                 */
/* ------------------------------------------------------------------ */

export interface Automation {
  id: string;
  label: string;
  params: string[];
}
