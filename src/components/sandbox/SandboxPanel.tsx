/**
 * SandboxPanel — workflow testing / simulation UI.
 *
 * Validates the workflow, sends it to POST /api/simulate,
 * and displays a step-by-step execution log with animated entries.
 */

'use client';

import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Loader2,
} from 'lucide-react';
import { useWorkflowStore } from '@/stores/workflow-store';
import { useSimulation } from '@/hooks/useSimulation';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import { validateWorkflow } from '@/lib/validation/workflow-validator';
import type { NodeType, SimLogEntry } from '@/lib/registry/node-types';

const statusConfig = {
  success: {
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  error: {
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
  },
};

function StepEntry({ entry, index }: { entry: SimLogEntry; index: number }) {
  const nodeType = entry.nodeType as NodeType;
  const config = NODE_CONFIGS[nodeType];
  const Icon = config?.icon ?? Play;
  const status = statusConfig[entry.status];
  const StatusIcon = status.icon;

  return (
    <div
      className={`
        flex items-start gap-3 p-3 rounded-xl border
        ${status.bg} ${status.border}
        animate-in slide-in-from-left-2 fade-in duration-300
      `}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Step number badge */}
      <div
        className={`
          w-7 h-7 shrink-0 rounded-full flex items-center justify-center
          text-xs font-bold text-white ${config?.color ?? 'bg-gray-500'}
        `}
      >
        {entry.step}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-gray-500 shrink-0" />
          <span className="text-sm font-semibold text-gray-800 truncate">
            {entry.title}
          </span>
          <StatusIcon size={14} className={`${status.color} shrink-0 ml-auto`} />
        </div>
        <p className="text-xs text-gray-600 mt-1">{entry.message}</p>
        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-gray-400">
          <Clock size={10} />
          <span>{entry.duration}ms</span>
        </div>
      </div>
    </div>
  );
}

export function SandboxPanel() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const setNodeErrors = useWorkflowStore((s) => s.setNodeErrors);
  const { status, logs, validation, run, reset } = useSimulation();

  const preValidation = validateWorkflow(nodes, edges);

  const handleRun = async () => {
    // Set validation errors on nodes for visual display
    for (const node of nodes) {
      const nodeType = node.data.nodeType as NodeType;
      const config = NODE_CONFIGS[nodeType];
      if (config) {
        const errors = config.validate(node.data);
        setNodeErrors(node.id, errors);
      }
    }

    await run(nodes, edges);
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Play size={14} className="text-white ml-0.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Sandbox</h2>
            <p className="text-[10px] text-gray-400">Test your workflow</p>
          </div>
        </div>
      </div>

      {/* Pre-simulation summary */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold text-gray-800">{nodes.length}</div>
            <div className="text-[10px] text-gray-400">Nodes</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-800">{edges.length}</div>
            <div className="text-[10px] text-gray-400">Edges</div>
          </div>
          <div>
            <div
              className={`text-lg font-bold ${
                preValidation.valid ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {preValidation.valid ? '✓' : preValidation.errors.length}
            </div>
            <div className="text-[10px] text-gray-400">
              {preValidation.valid ? 'Valid' : 'Errors'}
            </div>
          </div>
        </div>
      </div>

      {/* Run button */}
      <div className="px-4 py-3 border-b border-gray-100">
        {status === 'idle' || status === 'error' || status === 'done' ? (
          <button
            onClick={handleRun}
            disabled={nodes.length === 0}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5
                       text-sm font-semibold text-white rounded-xl
                       bg-gradient-to-r from-emerald-500 to-teal-600
                       hover:from-emerald-600 hover:to-teal-700
                       disabled:opacity-50 disabled:cursor-not-allowed
                       shadow-md hover:shadow-lg transition-all"
          >
            {status === 'done' ? (
              <>
                <RotateCcw size={16} />
                Run Again
              </>
            ) : (
              <>
                <Play size={16} />
                Test Workflow
              </>
            )}
          </button>
        ) : (
          <div className="w-full flex items-center justify-center gap-2 px-4 py-2.5
                          text-sm font-medium text-gray-500 rounded-xl bg-gray-100">
            <Loader2 size={16} className="animate-spin" />
            {status === 'validating' ? 'Validating...' : 'Simulating...'}
          </div>
        )}
      </div>

      {/* Validation errors */}
      {validation && !validation.valid && (
        <div className="px-4 py-3 border-b border-red-100 bg-red-50 space-y-1.5">
          <h3 className="text-xs font-semibold text-red-700">Validation Failed</h3>
          {validation.errors.map((err, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-red-600">
              <XCircle size={12} className="mt-0.5 shrink-0" />
              <span>{err.message}</span>
            </div>
          ))}
          {validation.warnings.map((warn, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-amber-600">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" />
              <span>{warn.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Execution log */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {logs.length === 0 && status !== 'running' && (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 mb-3 rounded-2xl bg-gray-100 flex items-center justify-center">
              <Play size={20} className="text-gray-300 ml-0.5" />
            </div>
            <p className="text-xs text-gray-400">
              Click &quot;Test Workflow&quot; to simulate execution
            </p>
          </div>
        )}

        {logs.map((entry, i) => (
          <StepEntry key={entry.nodeId} entry={entry} index={i} />
        ))}

        {status === 'running' && logs.length > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-200">
            <Loader2 size={14} className="animate-spin text-blue-500" />
            <span className="text-xs text-blue-600">Executing next step...</span>
          </div>
        )}
      </div>

      {/* Completion summary */}
      {status === 'done' && logs.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-100 bg-emerald-50">
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 size={14} className="text-emerald-500" />
            <span className="font-semibold text-emerald-700">
              Simulation complete — {logs.length} steps executed
            </span>
          </div>
          <div className="flex gap-3 mt-1.5 text-[10px] text-gray-500">
            <span>
              Total:{' '}
              {logs.reduce((sum, l) => sum + l.duration, 0)}ms
            </span>
            <span>
              Success: {logs.filter((l) => l.status === 'success').length}
            </span>
            <span>
              Warnings: {logs.filter((l) => l.status === 'warning').length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
