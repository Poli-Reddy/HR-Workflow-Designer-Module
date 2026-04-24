/**
 * FieldRenderer — renders a single form field based on FieldSchema.
 *
 * This is the only place where a switch on field.type exists,
 * and it's purely a UI concern — mapping schema types to primitives.
 * It is NOT a switch on node type. Any node type with a 'text' field
 * gets the same text input.
 */

'use client';

import type { FieldSchema, KVPair } from '@/lib/registry/node-types';
import { KVPairEditor } from './KVPairEditor';
import { useAutomations } from '@/hooks/useAutomations';

interface FieldRendererProps {
  field: FieldSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
}

export function FieldRenderer({ field, value, onChange, error }: FieldRendererProps) {
  const { automations } = useAutomations();

  const baseInputClass = `
    w-full px-3 py-2 text-sm border rounded-lg bg-white
    focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
    outline-none transition-all
    ${error ? 'border-red-400 ring-2 ring-red-400/20' : 'border-gray-300'}
  `;

  const renderField = () => {
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={baseInputClass}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            rows={3}
            className={`${baseInputClass} resize-none`}
          />
        );

      case 'select': {
        // For actionId in auto nodes, use dynamically loaded options
        const options =
          field.key === 'actionId'
            ? automations.map((a) => a.label)
            : field.options ?? [];

        const selectValue =
          field.key === 'actionId'
            ? automations.find((a) => a.id === value)?.label ?? ''
            : (value as string) ?? '';

        return (
          <select
            value={selectValue}
            onChange={(e) => {
              if (field.key === 'actionId') {
                const auto = automations.find((a) => a.label === e.target.value);
                onChange(auto?.id ?? e.target.value);
              } else {
                onChange(e.target.value);
              }
            }}
            className={baseInputClass}
          >
            <option value="">Select...</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );
      }

      case 'date':
        return (
          <input
            type="date"
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
            className={baseInputClass}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value !== undefined && value !== null ? String(value) : ''}
            onChange={(e) => {
              const num = e.target.value === '' ? undefined : Number(e.target.value);
              onChange(num);
            }}
            placeholder={field.placeholder}
            className={baseInputClass}
          />
        );

      case 'toggle':
        return (
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className="sr-only peer"
            />
            <div
              className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4
                          peer-focus:ring-blue-300/30 rounded-full peer
                          peer-checked:after:translate-x-full peer-checked:after:border-white
                          after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                          after:bg-white after:border-gray-300 after:border after:rounded-full
                          after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
            />
          </label>
        );

      case 'kv-pairs':
        return (
          <KVPairEditor
            value={(value as KVPair[]) ?? []}
            onChange={(pairs) => onChange(pairs)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500">*</span>}
      </label>
      {renderField()}
      {error && (
        <p className="text-xs text-red-500 mt-0.5">{error}</p>
      )}
    </div>
  );
}
