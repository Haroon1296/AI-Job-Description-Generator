export function EmptyState() {
  return (
    <div className="flex h-full min-h-[24rem] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 rounded-full bg-brand-50 p-3.5">
        <svg className="h-6 w-6 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25M9 16.5v.75m3-3v3m3-6v6m-9-13.5h6.75L19.5 8.25v10.125a2.625 2.625 0 0 1-2.625 2.625H6.375A2.625 2.625 0 0 1 3.75 18.375V6.375A2.625 2.625 0 0 1 6.375 3.75Z" />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-slate-800">No job description yet</h2>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-500">
        Fill in the role details on the left and generate one. You can edit every section
        afterwards, or regenerate any of them on its own.
      </p>
    </div>
  );
}
