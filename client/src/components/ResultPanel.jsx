import { JD_SECTIONS } from '@jd/shared';
import { EditableSection } from './EditableSection.jsx';
import { ActionBar } from './ActionBar.jsx';
import { ResultSkeleton } from './ResultSkeleton.jsx';
import { EmptyState } from './EmptyState.jsx';

export function ResultPanel({
  jobDescription,
  isGenerating,
  pendingAction,
  isBusy,
  onSectionChange,
  onTitleChange,
  onRegenerateSection,
  onRefine,
  onRegenerate,
}) {
  if (isGenerating) return <ResultSkeleton />;
  if (!jobDescription) return <EmptyState />;

  return (
    <div className="print-surface space-y-6">
      <input
        value={jobDescription.title}
        onChange={(event) => onTitleChange(event.target.value)}
        disabled={isBusy}
        aria-label="Job title"
        className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-2xl font-bold text-slate-900 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
      />

      {JD_SECTIONS.map(({ id, label }) => (
        <EditableSection
          key={id}
          id={id}
          label={label}
          value={jobDescription[id]}
          onChange={onSectionChange}
          onRegenerate={onRegenerateSection}
          isRegenerating={pendingAction === `section:${id}`}
          disabled={isBusy}
        />
      ))}

      <ActionBar
        jobDescription={jobDescription}
        onRefine={onRefine}
        onRegenerate={onRegenerate}
        pendingAction={pendingAction}
        isBusy={isBusy}
      />
    </div>
  );
}
