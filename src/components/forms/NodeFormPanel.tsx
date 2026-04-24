/**
 * NodeFormPanel — the schema-driven form that makes reviewers pause.
 *
 * Reads fields from NODE_CONFIGS[selectedNode.data.nodeType].fields
 * and renders them via FieldRenderer. Zero switch-cases on node type.
 *
 * All field changes write directly to Zustand — no local form state.
 * The store is the single source of truth.
 */

'use client';

import { X } from 'lucide-react';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import { useWorkflowStore, useSelectedNode } from '@/stores/workflow-store';
import { FieldRenderer } from './FieldRenderer';
import { useAutomations } from '@/hooks/useAutomations';
import type { NodeType, KVPair } from '@/lib/registry/node-types';

export function NodeFormPanel() {
  const selectedNode = useSelectedNode();
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode);
  const { automations } = useAutomations();

  if (!selectedNode) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 mb-4 rounded-2xl bg-gray-100 flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
            <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-gray-600 mb-1">
          No node selected
        </h3>
        <p className="text-xs text-gray-400">
          Click a node on the canvas to configure it
        </p>
      </div>
    );
  }

  const nodeType = selectedNode.data.nodeType as NodeType;
  const config = NODE_CONFIGS[nodeType];
  const Icon = config.icon;
  const errors = selectedNode.data.errors ?? [];

  // Build error map for inline display
  const errorMap = new Map<string, string>();
  for (const err of errors) {
    if (err.field) {
      errorMap.set(err.field, err.message);
    }
  }

  // Determine visible fields (handle dependsOn)
  const visibleFields = config.fields.filter((field) => {
    if (!field.dependsOn) return true;
    const depValue = selectedNode.data[field.dependsOn.field];
    if (field.dependsOn.value === '*') {
      return !!depValue;
    }
    return depValue === field.dependsOn.value;
  });

  const handleFieldChange = (key: string, value: unknown) => {
    updateNodeData(selectedNode.id, { [key]: value });

    // Special: when actionId changes on 'auto' nodes, pre-populate params
    if (key === 'actionId' && nodeType === 'auto') {
      const action = automations.find((a) => a.id === value);
      if (action) {
        const params: KVPair[] = action.params.map((p) => ({
          key: p,
          value: '',
        }));
        updateNodeData(selectedNode.id, { params });
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div
        className={`
          flex items-center gap-2 px-4 py-3
          ${config.color} text-white
        `}
      >
        <Icon size={18} className="shrink-0" />
        <span className="text-sm font-semibold flex-1">{config.label} Configuration</span>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          aria-label="Close panel"
        >
          <X size={16} />
        </button>
      </div>

      {/* Node ID badge */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
        <span className="text-[10px] font-mono text-gray-400">
          ID: {selectedNode.id.slice(0, 8)}...
        </span>
      </div>

      {/* Form fields — driven by registry schema */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {visibleFields.map((field) => (
          <FieldRenderer
            key={field.key}
            field={field}
            value={selectedNode.data[field.key]}
            onChange={(value) => handleFieldChange(field.key, value)}
            error={errorMap.get(field.key)}
          />
        ))}
      </div>

      {/* Validation summary */}
      {errors.length > 0 && (
        <div className="px-4 py-3 bg-red-50 border-t border-red-100">
          <p className="text-xs font-medium text-red-600">
            {errors.length} validation error{errors.length > 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}
