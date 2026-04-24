/**
 * MSW Handlers — Mock Service Worker v2
 *
 * Intercepts HTTP requests at the network level, so the app
 * uses real fetch() calls and the mock layer is transparent.
 * This same set of handlers works in both the browser (dev)
 * and Node.js (Vitest tests).
 */

import { http, HttpResponse } from 'msw';
import type { WorkflowNode, WorkflowEdge } from '@/lib/registry/node-types';
import { NODE_CONFIGS } from '@/lib/registry/node-registry';
import { topologicalSort } from '@/lib/graph/topological-sort';
import type { NodeType } from '@/lib/registry/node-types';

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const AUTOMATIONS = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient'],
  },
  {
    id: 'notify_slack',
    label: 'Notify Slack',
    params: ['channel', 'message'],
  },
  {
    id: 'create_ticket',
    label: 'Create Ticket',
    params: ['project', 'title', 'priority'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['employeeId', 'field', 'value'],
  },
];

/* ------------------------------------------------------------------ */
/*  In-memory workflow store (session persistence)                     */
/* ------------------------------------------------------------------ */

const workflowMemory = new Map<string, unknown>();

/* ------------------------------------------------------------------ */
/*  Handlers                                                           */
/* ------------------------------------------------------------------ */

export const handlers = [
  /* ── GET /api/automations ────────────────────────────────────────── */
  http.get('/api/automations', () => {
    return HttpResponse.json(AUTOMATIONS);
  }),

  /* ── POST /api/simulate ──────────────────────────────────────────── */
  http.post('/api/simulate', async ({ request }) => {
    const body = (await request.json()) as {
      nodes: WorkflowNode[];
      edges: WorkflowEdge[];
    };
    const { nodes, edges } = body;

    // Topological sort determines execution order
    const ordered = topologicalSort(nodes, edges);

    if (!ordered) {
      return HttpResponse.json(
        { error: 'Workflow contains a cycle' },
        { status: 400 },
      );
    }

    // Build step-by-step results
    const steps = ordered.map((node, i) => {
      const nodeType = node.data.nodeType as NodeType;
      const config = NODE_CONFIGS[nodeType];
      const result = config.simulateStep(node.data, {
        stepIndex: i,
        totalSteps: ordered.length,
      });

      return {
        step: i + 1,
        nodeId: node.id,
        nodeType: node.data.nodeType,
        title: node.data.title || node.data.nodeType,
        status: result.status,
        message: result.message,
        duration: result.duration,
      };
    });

    return HttpResponse.json({ steps, total: steps.length });
  }),

  /* ── POST /api/workflows (save) ──────────────────────────────────── */
  http.post('/api/workflows', async ({ request }) => {
    const workflow = (await request.json()) as Record<string, unknown>;
    const id = (workflow.id as string) || crypto.randomUUID();
    workflowMemory.set(id, { ...workflow, id });
    return HttpResponse.json({ id, saved: true });
  }),

  /* ── GET /api/workflows/:id (load) ───────────────────────────────── */
  http.get('/api/workflows/:id', ({ params }) => {
    const workflow = workflowMemory.get(params.id as string);
    if (workflow) {
      return HttpResponse.json(workflow);
    }
    return new HttpResponse(null, { status: 404 });
  }),
];
