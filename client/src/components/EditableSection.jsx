import { ListEditor } from './ListEditor.jsx';
import { Spinner } from './Spinner.jsx';

/**
 * One section of the generated JD: editable in place, and regenerable on its own.
 *
 * Per-section regeneration is only this simple because the JD is a structured
 * object — the server swaps one field and returns the rest untouched.
 */
export function EditableSection({ id, label, value, onChange, onRegenerate, isRegenerating, disabled }) {
  const isList = Array.isArray(value);

  return (
    <section className="animate-fade-in">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{label}</h3>
        <button
          type="button"
          onClick={() => onRegenerate(id)}
          disabled={disabled}
          className="no-print btn-ghost px-2 py-1 text-xs"
          title={`Regenerate ${label.toLowerCase()}`}
        >
          {isRegenerating ? (
            <>
              <Spinner className="h-3 w-3" />
              Regenerating…
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h1.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v3.242a.75.75 0 0 0 1.5 0v-1.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm-12.624-3.4a5.5 5.5 0 0 1 9.201-2.466l.312.311H10.77a.75.75 0 0 0 0 1.5h3.243a.75.75 0 0 0 .75-.75V3.377a.75.75 0 0 0-1.5 0v1.43l-.31-.31A7 7 0 0 0 1.24 7.635a.75.75 0 1 0 1.449.39Z"
                  clipRule="evenodd"
                />
              </svg>
              Regenerate
            </>
          )}
        </button>
      </div>

      {isRegenerating ? (
        <div className="space-y-2 py-1" aria-hidden="true">
          {[...Array(isList ? 4 : 3)].map((_, index) => (
            <div
              key={index}
              className="h-3 animate-pulse rounded bg-slate-200"
              style={{ width: `${92 - index * 11}%` }}
            />
          ))}
        </div>
      ) : isList ? (
        <ListEditor items={value} onChange={(next) => onChange(id, next)} disabled={disabled} />
      ) : (
        <textarea
          value={value}
          rows={4}
          disabled={disabled}
          onChange={(event) => onChange(id, event.target.value)}
          className="w-full resize-y rounded border border-transparent bg-transparent px-1.5 py-1 text-sm leading-relaxed text-slate-700 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
          aria-label={label}
        />
      )}
    </section>
  );
}
