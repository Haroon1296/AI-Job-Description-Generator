import { JobForm } from './components/JobForm.jsx';
import { ResultPanel } from './components/ResultPanel.jsx';
import { ErrorBanner } from './components/ErrorBanner.jsx';
import { useJobDescription } from './hooks/useJobDescription.js';

/**
 * Everything lives on one page: the form on the left, the generated job
 * description on the right. On narrow screens the two stack.
 */
export default function App() {
  const jd = useJobDescription();

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              JD
            </span>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-slate-900">
                AI Job Description Generator
              </h1>
              <p className="text-xs leading-tight text-slate-500">
                Professional job descriptions in seconds
              </p>
            </div>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer noopener"
            className="btn-ghost text-xs"
          >
            View source
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <ErrorBanner message={jd.error} onDismiss={jd.dismissError} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <div className="no-print card h-fit p-5">
            <JobForm onSubmit={jd.generate} isBusy={jd.isBusy} />
          </div>

          <div className="card print-surface p-6">
            <ResultPanel
              jobDescription={jd.jobDescription}
              isGenerating={jd.isGenerating}
              pendingAction={jd.pendingAction}
              isBusy={jd.isBusy}
              onSectionChange={jd.updateSection}
              onTitleChange={jd.updateTitle}
              onRegenerateSection={jd.regenerateSection}
              onRefine={jd.refine}
              onRegenerate={jd.regenerate}
            />
          </div>
        </div>
      </main>

      <footer className="no-print mx-auto max-w-7xl px-4 pb-8 pt-2 text-center text-xs text-slate-400 sm:px-6">
        Generated content is a starting point — review it before publishing.
      </footer>
    </div>
  );
}
