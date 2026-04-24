/**
 * useSimulation — manages workflow simulation lifecycle.
 *
 * Sends the workflow graph to POST /api/simulate and
 * processes the step-by-step results with progressive display.
 */

'use client';

import { useState, useCallback } from 'react';
import type { SimLogEntry, WorkflowNode, WorkflowEdge } from '@/lib/registry/node-types';
import { validateWorkflow } from '@/lib/validation/workflow-validator';
import type { WorkflowValidationResult } from '@/lib/validation/workflow-validator';

export type SimulationStatus = 'idle' | 'validating' | 'running' | 'done' | 'error';

interface UseSimulationReturn {
  status: SimulationStatus;
  logs: SimLogEntry[];
  validation: WorkflowValidationResult | null;
  run: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => Promise<void>;
  reset: () => void;
}

export function useSimulation(): UseSimulationReturn {
  const [status, setStatus] = useState<SimulationStatus>('idle');
  const [logs, setLogs] = useState<SimLogEntry[]>([]);
  const [validation, setValidation] = useState<WorkflowValidationResult | null>(null);

  const reset = useCallback(() => {
    setStatus('idle');
    setLogs([]);
    setValidation(null);
  }, []);

  const run = useCallback(async (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    // Step 1: Validate
    setStatus('validating');
    setLogs([]);

    const result = validateWorkflow(nodes, edges);
    setValidation(result);

    if (!result.valid) {
      setStatus('error');
      return;
    }

    // Step 2: Simulate
    setStatus('running');

    try {
      // Strip React Flow internal fields — keep only data
      const cleanNodes = nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: { ...n.data, errors: undefined },
      }));

      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes: cleanNodes, edges }),
      });

      if (!res.ok) {
        setStatus('error');
        return;
      }

      const data = (await res.json()) as { steps: SimLogEntry[]; total: number };

      // Progressive reveal — stagger step display
      for (let i = 0; i < data.steps.length; i++) {
        await new Promise<void>((resolve) => setTimeout(resolve, 600));
        setLogs((prev) => [...prev, data.steps[i]]);
      }

      setStatus('done');
    } catch {
      setStatus('error');
    }
  }, []);

  return { status, logs, validation, run, reset };
}
