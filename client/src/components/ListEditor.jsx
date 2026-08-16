import { useState } from 'react';

/** Editable bullet list. Each item is its own input so edits stay per-bullet. */
export function ListEditor({ items, onChange, disabled, addLabel = 'Add item' }) {
  const [draft, setDraft] = useState('');

  const updateItem = (index, text) =>
    onChange(items.map((item, i) => (i === index ? text : item)));

  const removeItem = (index) => onChange(items.filter((_, i) => i !== index));

  const addItem = () => {
    const text = draft.trim();
    if (!text) return;
    onChange([...items, text]);
    setDraft('');
  };

  return (
    <div className="space-y-1">
      <ul className="space-y-1">
        {items.map((item, index) => (
          <li key={index} className="group flex items-start gap-2">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden="true" />
            <textarea
              value={item}
              rows={1}
              disabled={disabled}
              onChange={(event) => updateItem(index, event.target.value)}
              onInput={(event) => {
                event.target.style.height = 'auto';
                event.target.style.height = `${event.target.scrollHeight}px`;
              }}
              className="flex-1 resize-none rounded border border-transparent bg-transparent px-1.5 py-1 text-sm leading-relaxed text-slate-700 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
              aria-label={`Item ${index + 1}`}
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={disabled}
              className="no-print mt-1 shrink-0 rounded p-1 text-slate-300 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-600 focus:opacity-100 group-hover:opacity-100"
              aria-label={`Remove item ${index + 1}`}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      <div className="no-print flex items-center gap-2 pl-3.5 pt-1">
        <input
          type="text"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addItem();
            }
          }}
          placeholder={addLabel}
          className="flex-1 rounded border border-dashed border-slate-300 bg-transparent px-2 py-1 text-sm placeholder:text-slate-400 focus:border-solid focus:border-brand-500 focus:bg-white focus:outline-none"
        />
      </div>
    </div>
  );
}
