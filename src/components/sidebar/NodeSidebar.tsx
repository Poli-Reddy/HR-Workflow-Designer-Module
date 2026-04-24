/**
 * NodeSidebar — draggable node palette + workflow actions.
 *
 * Each card reads label, color, and icon from NODE_CONFIGS.
 * Drag-and-drop sets nodeType in dataTransfer for the canvas to read.
 *
 * Also includes: Export/Import, Undo/Redo, Workflow stats.
 */

'use client';

import { useCallback, useRef } from 'react';
import {
  Download,
  Upload,
  Undo2,
  Redo2,
  Trash2,
  Workflow,
} from 'lucide-react';
import { NODE_CONFIGS, NODE_TYPE_LIST } from '@/lib/registry/node-registry';
import { useWorkflowStore } from '@/stores/workflow-store';
import { validateWorkflow } from '@/lib/validation/workflow-validator';
import type { NodeType } from '@/lib/registry/node-types';

export function NodeSidebar() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const loadWorkflow = useWorkflowStore((s) => s.loadWorkflow);
  const clearWorkflow = useWorkflowStore((s) => s.clearWorkflow);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validation = validateWorkflow(nodes, edges);

  // Undo / Redo
  const handleUndo = useCallback(() => {
    useWorkflowStore.temporal.getState().undo();
  }, []);

  const handleRedo = useCallback(() => {
    useWorkflowStore.temporal.getState().redo();
  }, []);

  // Export
  const handleExport = useCallback(() => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  // Import
  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.nodes && parsed.edges) {
            loadWorkflow(parsed);
          }
        } catch {
          // Invalid JSON — silently ignore
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [loadWorkflow],
  );

  const onDragStart = (e: React.DragEvent, nodeType: NodeType) => {
    e.dataTransfer.setData('application/reactflow-type', nodeType);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* Logo / Header */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center">
            <Workflow size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900">HR Workflow</h1>
            <p className="text-[10px] text-gray-400">Designer Module</p>
          </div>
        </div>
      </div>

      {/* Node palette */}
      <div className="px-3 py-3 border-b border-gray-100">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
          Drag to Canvas
        </h2>
        <div className="space-y-1.5">
          {NODE_TYPE_LIST.map((type) => {
            const config = NODE_CONFIGS[type];
            const Icon = config.icon;
            return (
              <div
                key={type}
                draggable
                onDragStart={(e) => onDragStart(e, type)}
                className={`
                  flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-grab
                  border border-gray-200 bg-white
                  hover:shadow-md hover:border-gray-300 hover:scale-[1.02]
                  active:cursor-grabbing active:scale-95
                  transition-all duration-150
                `}
              >
                <div
                  className={`
                    w-8 h-8 rounded-lg flex items-center justify-center
                    ${config.color} text-white shrink-0
                  `}
                >
                  <Icon size={14} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-800">
                    {config.label}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {type === 'start' && 'Workflow entry point'}
                    {type === 'task' && 'Human task step'}
                    {type === 'approval' && 'Manager approval'}
                    {type === 'auto' && 'System action'}
                    {type === 'end' && 'Workflow completion'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="px-3 py-3 border-b border-gray-100 space-y-1.5">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
          Actions
        </h2>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleUndo}
            className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium
                       text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100
                       transition-colors"
          >
            <Undo2 size={14} />
            Undo
          </button>
          <button
            onClick={handleRedo}
            className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium
                       text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100
                       transition-colors"
          >
            <Redo2 size={14} />
            Redo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium
                       text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100
                       transition-colors"
          >
            <Download size={14} />
            Export
          </button>
          <button
            onClick={handleImport}
            className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium
                       text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100
                       transition-colors"
          >
            <Upload size={14} />
            Import
          </button>
        </div>

        <button
          onClick={clearWorkflow}
          className="flex items-center gap-1.5 px-2.5 py-2 w-full text-xs font-medium
                     text-red-600 bg-red-50 rounded-lg hover:bg-red-100
                     transition-colors"
        >
          <Trash2 size={14} />
          Clear Canvas
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Stats */}
      <div className="px-3 py-3 mt-auto">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
          Workflow Stats
        </h2>
        <div className="space-y-1.5">
          <div className="flex justify-between px-1 text-xs">
            <span className="text-gray-500">Nodes</span>
            <span className="font-semibold text-gray-800">{nodes.length}</span>
          </div>
          <div className="flex justify-between px-1 text-xs">
            <span className="text-gray-500">Edges</span>
            <span className="font-semibold text-gray-800">{edges.length}</span>
          </div>
          <div className="flex justify-between px-1 text-xs">
            <span className="text-gray-500">Status</span>
            <span
              className={`font-semibold ${
                validation.valid ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {nodes.length === 0
                ? 'Empty'
                : validation.valid
                  ? 'Valid ✓'
                  : `${validation.errors.length} error${validation.errors.length > 1 ? 's' : ''}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
