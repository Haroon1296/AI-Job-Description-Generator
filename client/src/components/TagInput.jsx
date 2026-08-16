import { useState } from 'react';

/**
 * Skills entry. Enter or comma commits a tag; Backspace on an empty input
 * removes the last one. Duplicates are rejected case-insensitively so "React"
 * and "react" cannot both end up in the prompt.
 */
export function TagInput({ value = [], onChange, max, placeholder, id, disabled }) {
  const [draft, setDraft] = useState('');
  const atLimit = value.length >= max;

  const addTag = (raw) => {
    const tag = raw.trim().replace(/,+$/, '');
    if (!tag || atLimit) return;
    if (value.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  };

  const removeTag = (index) => onChange(value.filter((_, i) => i !== index));

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(draft);
      return;
    }
    if (event.key === 'Backspace' && !draft && value.length) {
      removeTag(value.length - 1);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-300 bg-white p-2 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
        {value.map((tag, index) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md bg-brand-50 py-1 pl-2 pr-1 text-xs font-medium text-brand-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              disabled={disabled}
              className="rounded p-0.5 text-brand-500 hover:bg-brand-100 hover:text-brand-800"
              aria-label={`Remove ${tag}`}
            >
              <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          value={draft}
          disabled={disabled || atLimit}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(draft)}
          placeholder={atLimit ? `Limit of ${max} reached` : placeholder}
          className="min-w-[8rem] flex-1 border-0 bg-transparent px-1 py-1 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Press Enter to add. {value.length}/{max}
      </p>
    </div>
  );
}
