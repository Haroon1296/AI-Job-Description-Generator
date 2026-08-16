import { TEMPLATES } from '@jd/shared';

/** Radio group styled as cards. Template choice changes the whole voice of the output. */
export function TemplateSelector({ value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="label">Writing style</legend>
      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((template) => {
          const selected = value === template.id;
          return (
            <label
              key={template.id}
              className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                selected
                  ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
            >
              <input
                type="radio"
                name="template"
                value={template.id}
                checked={selected}
                onChange={() => onChange(template.id)}
                className="sr-only"
              />
              <span
                className={`block text-sm font-medium ${selected ? 'text-brand-800' : 'text-slate-800'}`}
              >
                {template.name}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                {template.description}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
