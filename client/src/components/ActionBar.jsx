import { useState } from 'react';
import { REFINE_ACTIONS } from '@jd/shared';
import { copyToClipboard, downloadPdf, downloadTxt, printJobDescription } from '../lib/exporters.js';
import { Spinner } from './Spinner.jsx';

/**
 * AI actions on the left, export actions on the right.
 *
 * The AI actions all post the current JD back to the server; the export actions
 * are entirely local and work on whatever is on screen, including manual edits.
 */
export function ActionBar({ jobDescription, onRefine, onRegenerate, pendingAction, isBusy }) {
  const [copied, setCopied] = useState(false);
  const [exportError, setExportError] = useState(null);

  const handleCopy = async () => {
    try {
      await copyToClipboard(jobDescription);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setExportError('Could not copy to the clipboard.');
    }
  };

  const handlePdf = async () => {
    try {
      await downloadPdf(jobDescription);
    } catch {
      setExportError('Could not create the PDF.');
    }
  };

  return (
    <div className="no-print space-y-3 border-t border-slate-200 pt-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Refine with AI
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isBusy}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            {pendingAction === 'regenerate' ? <Spinner className="h-3 w-3" /> : null}
            Regenerate
          </button>
          {REFINE_ACTIONS.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => onRefine(action.id)}
              disabled={isBusy}
              title={action.description}
              className="btn-secondary px-2.5 py-1.5 text-xs"
            >
              {pendingAction === action.id ? <Spinner className="h-3 w-3" /> : null}
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Export</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={handleCopy} className="btn-secondary px-2.5 py-1.5 text-xs">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadTxt(jobDescription)}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            Download TXT
          </button>
          <button type="button" onClick={handlePdf} className="btn-secondary px-2.5 py-1.5 text-xs">
            Download PDF
          </button>
          <button
            type="button"
            onClick={printJobDescription}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            Print
          </button>
        </div>
        {exportError && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {exportError}
          </p>
        )}
      </div>
    </div>
  );
}
