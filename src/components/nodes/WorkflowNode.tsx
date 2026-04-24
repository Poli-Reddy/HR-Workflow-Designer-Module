/**
 * WorkflowNode — ONE generic node component for the React Flow canvas.
 *
 * This component renders differently for each node type by reading
 * from NODE_CONFIGS[data.nodeType]. There are NO separate components
 * per node type — the registry drives everything.
 *
 * Structure:
 * ┌──────────────────────────┐
 * │ [icon] Label        [!]  │  ← colored header bar
 * ├──────────────────────────┤
 * │ Title preview            │  ← 1-2 key field values
 * │ Status badge             │
 * └──────────────────────────┘
 */

'use client';

import { memo } from 'react';
import { Handle } from '@xyflow/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import type { NodeData, NodeType } from '@/lib/registry/node-types';

interface WorkflowNodeProps {
  data: NodeData;
  selected?: boolean;
}

function WorkflowNodeComponent({ data, selected }: WorkflowNodeProps) {
  const nodeType = data.nodeType as NodeType;
  const config = NODE_CONFIGS[nodeType];

  if (!config) return null;

  const Icon = config.icon;
  const errors = data.errors ?? [];
  const hasErrors = errors.length > 0;
  const title = (data.title as string) || config.label;

  // Preview: show the most relevant field values
  const previewFields = config.fields
    .filter((f) => f.key !== 'title' && f.type !== 'kv-pairs' && f.type !== 'toggle')
    .slice(0, 2);

  return (
    <div
      className={`
        relative min-w-[220px] max-w-[280px] rounded-xl
        bg-white shadow-lg border-2 transition-all duration-200
        ${selected ? `${config.borderColor} shadow-xl scale-[1.02]` : 'border-gray-200'}
        ${hasErrors ? 'ring-2 ring-red-400/50' : ''}
        hover:shadow-xl
      `}
    >
      {/* Error badge */}
      {hasErrors && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="relative group">
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold animate-pulse">
              {errors.length}
            </div>
            <div className="absolute right-0 top-8 hidden group-hover:block z-50 w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-xl">
              <div className="font-semibold mb-1">Validation Errors:</div>
              {errors.map((err, i) => (
                <div key={i} className="flex items-start gap-1 mt-1">
                  <AlertCircle size={12} className="text-red-400 mt-0.5 shrink-0" />
                  <span>{err.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Colored header bar */}
      <div
        className={`
          flex items-center gap-2 px-3 py-2 rounded-t-xl
          ${config.color} text-white
        `}
      >
        <Icon size={16} className="shrink-0" />
        <span className="text-sm font-semibold truncate">{config.label}</span>
        {!hasErrors && (
          <CheckCircle2 size={14} className="ml-auto shrink-0 opacity-70" />
        )}
        {hasErrors && (
          <AlertCircle size={14} className="ml-auto shrink-0 text-red-200" />
        )}
      </div>

      {/* Body */}
      <div className="px-3 py-2.5 space-y-1.5">
        {/* Node title */}
        <div className="text-sm font-medium text-gray-800 truncate">
          {title}
        </div>

        {/* Preview fields */}
        {previewFields.map((field) => {
          const value = data[field.key];
          if (!value) return null;
          return (
            <div
              key={field.key}
              className="flex items-center gap-1.5 text-xs text-gray-500"
            >
              <span className="font-medium text-gray-400">{field.label}:</span>
              <span className="truncate">{String(value)}</span>
            </div>
          );
        })}

        {/* Status badge */}
        <div className="flex items-center gap-1 mt-1">
          <span
            className={`
              inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium
              ${hasErrors ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}
            `}
          >
            {hasErrors ? 'Has errors' : 'Valid'}
          </span>
        </div>
      </div>

      {/* React Flow Handles */}
      {config.handles.map((handle) => (
        <Handle
          key={handle.id}
          type={handle.type}
          position={handle.position}
          id={handle.id}
          className={`
            !w-3 !h-3 !border-2 !border-white !shadow-md
            ${config.color}
          `}
        />
      ))}
    </div>
  );
}

export const WorkflowNodeMemo = memo(WorkflowNodeComponent);
