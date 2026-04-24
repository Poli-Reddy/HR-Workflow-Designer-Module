/**
 * WorkflowDesigner — main page.
 *
 * Three-panel layout:
 * ┌──────────┬──────────────────────────┬──────────────┐
 * │ Sidebar  │       Canvas             │  Form Panel  │
 * │ (240px)  │     (flex-1)             │    / Sandbox │
 * │          │                          │   (320px)    │
 * └──────────┴──────────────────────────┴──────────────┘
 */

'use client';

import { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { NodeSidebar } from '@/components/sidebar/NodeSidebar';
import { WorkflowCanvas } from '@/components/canvas/WorkflowCanvas';
import { NodeFormPanel } from '@/components/forms/NodeFormPanel';
import { SandboxPanel } from '@/components/sandbox/SandboxPanel';
import { useSelectedNode } from '@/stores/workflow-store';
import { FlaskConical, Settings2 } from 'lucide-react';

type RightPanel = 'config' | 'sandbox';

function WorkflowDesigner() {
  const selectedNode = useSelectedNode();
  const [rightPanel, setRightPanel] = useState<RightPanel>('config');

  // Auto-switch to config when a node is selected
  const effectivePanel = selectedNode ? 'config' : rightPanel;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-gray-100">
      {/* Left Sidebar — Node Palette */}
      <div className="w-[240px] shrink-0 shadow-xl z-10">
        <NodeSidebar />
      </div>

      {/* Center — React Flow Canvas */}
      <div className="flex-1 relative">
        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-2 bg-white/80 backdrop-blur-sm border-b border-gray-200">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-700">Workflow Canvas</h2>
            <span className="px-2 py-0.5 text-[10px] font-medium text-blue-600 bg-blue-50 rounded-full">
              Snap: 16px
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setRightPanel('config')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                effectivePanel === 'config'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <Settings2 size={14} />
              Configure
            </button>
            <button
              onClick={() => setRightPanel('sandbox')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                effectivePanel === 'sandbox'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <FlaskConical size={14} />
              Sandbox
            </button>
          </div>
        </div>

        <WorkflowCanvas />
      </div>

      {/* Right Panel — Config / Sandbox */}
      <div className="w-[320px] shrink-0 shadow-xl z-10">
        {effectivePanel === 'config' ? <NodeFormPanel /> : <SandboxPanel />}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <ReactFlowProvider>
      <WorkflowDesigner />
    </ReactFlowProvider>
  );
}
