/**
 * useAutomations — fetches available automation actions from the mock API.
 * Caches the result in module scope so it's fetched once per session.
 */

'use client';

import { useState, useEffect } from 'react';
import type { Automation } from '@/lib/registry/node-types';

let cachedAutomations: Automation[] | null = null;
let fetchPromise: Promise<Automation[]> | null = null;

async function fetchAutomations(): Promise<Automation[]> {
  const res = await fetch('/api/automations');
  if (!res.ok) throw new Error('Failed to fetch automations');
  return res.json() as Promise<Automation[]>;
}

export function useAutomations() {
  const [automations, setAutomations] = useState<Automation[]>(
    cachedAutomations ?? [],
  );
  const [loading, setLoading] = useState(!cachedAutomations);

  useEffect(() => {
    if (cachedAutomations) {
      setAutomations(cachedAutomations);
      setLoading(false);
      return;
    }

    if (!fetchPromise) {
      fetchPromise = fetchAutomations();
    }

    fetchPromise
      .then((data) => {
        cachedAutomations = data;
        setAutomations(data);
      })
      .catch(() => {
        // Silently fail — options will just be empty
      })
      .finally(() => setLoading(false));
  }, []);

  return { automations, loading };
}
