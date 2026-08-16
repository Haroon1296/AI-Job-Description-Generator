/**
 * Generation takes 15-30 seconds. A skeleton shaped like the real output makes
 * the wait legible — the user can see what is coming and where.
 */
const SECTIONS = [
  { label: 'About the Role', lines: 3 },
  { label: 'Responsibilities', lines: 5 },
  { label: 'Required Skills', lines: 4 },
  { label: 'What We Offer', lines: 3 },
];

export function ResultSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Generating job description">
      <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
      {SECTIONS.map((section) => (
        <div key={section.label} className="space-y-2">
          <div className="text-sm font-semibold uppercase tracking-wide text-slate-300">
            {section.label}
          </div>
          {[...Array(section.lines)].map((_, index) => (
            <div
              key={index}
              className="h-3 animate-pulse rounded bg-slate-200"
              style={{ width: `${95 - index * 9}%`, animationDelay: `${index * 90}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
