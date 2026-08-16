import { useState } from 'react';

/**
 * Optional responsibilities. Sentences rather than tags, so each one gets its
 * own row. Leaving this empty is the normal case — the AI infers them instead.
 */
export function ListInput({ value = [], onChange, max, placeholder, id, disabled }) {
  const [draft, setDraft] = useState('');
  const atLimit = value.length >= max;

  const addItem = () => {
    const item = draft.trim();
    if (!item || atLimit) return;
    onChange([...value, item]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <ul className="space-y-1.5">
          {value.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700"
            >
              <span className="flex-1">{item}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                disabled={disabled}
                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label={`Remove "${item}"`}
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          disabled={disabled || atLimit}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addItem();
            }
          }}
          placeholder={atLimit ? `Limit of ${max} reached` : placeholder}
          className="input"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={disabled || atLimit || !draft.trim()}
          className="btn-secondary shrink-0"
        >
          Add
        </button>
      </div>
    </div>
  );
}
