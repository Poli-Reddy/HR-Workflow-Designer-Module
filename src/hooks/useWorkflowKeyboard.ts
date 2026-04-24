/**
 * useWorkflowKeyboard — keyboard shortcut handler for the workflow canvas.
 * Registers Delete, Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z globally.
 */

'use client';

import { useEffect, useCallback } from 'react';
import { useWorkflowStore } from '@/stores/workflow-store';

export function useWorkflowKeyboard() {
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      // Delete / Backspace — delete selected node
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedNodeId
      ) {
        e.preventDefault();
        deleteNode(selectedNodeId);
      }

      // Ctrl+Z — Undo
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        useWorkflowStore.temporal.getState().undo();
      }

      // Ctrl+Y or Ctrl+Shift+Z — Redo
      if (
        (e.key === 'y' && (e.ctrlKey || e.metaKey)) ||
        (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)
      ) {
        e.preventDefault();
        useWorkflowStore.temporal.getState().redo();
      }
    },
    [deleteNode, selectedNodeId],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
