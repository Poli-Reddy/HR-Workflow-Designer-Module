/**
 * KVPairEditor — edits an array of { key, value } pairs.
 *
 * Used for metadata, custom fields, and action parameters.
 * Add/delete rows, all changes flow directly to Zustand.
 */

'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { KVPair } from '@/lib/registry/node-types';

interface KVPairEditorProps {
  value: KVPair[];
  onChange: (pairs: KVPair[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export function KVPairEditor({
  value,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: KVPairEditorProps) {
  const pairs = Array.isArray(value) ? value : [];

  const updatePair = (index: number, field: 'key' | 'value', newVal: string) => {
    const updated = pairs.map((p, i) =>
      i === index ? { ...p, [field]: newVal } : p,
    );
    onChange(updated);
  };

  const addPair = () => {
    onChange([...pairs, { key: '', value: '' }]);
  };

  const removePair = (index: number) => {
    onChange(pairs.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {pairs.map((pair, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            type="text"
            value={pair.key}
            onChange={(e) => updatePair(index, 'key', e.target.value)}
            placeholder={keyPlaceholder}
            className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg
                       bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                       outline-none transition-all"
          />
          <input
            type="text"
            value={pair.value}
            onChange={(e) => updatePair(index, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg
                       bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                       outline-none transition-all"
          />
          <button
            type="button"
            onClick={() => removePair(index)}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50
                       rounded-lg transition-colors"
            aria-label="Remove pair"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addPair}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium
                   text-blue-600 hover:text-blue-700 hover:bg-blue-50
                   rounded-lg transition-colors"
      >
        <Plus size={14} />
        Add pair
      </button>
    </div>
  );
}
