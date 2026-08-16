import { useCallback, useRef, useState } from 'react';
import { api } from '../lib/api.js';

/**
 * Owns the generated job description.
 *
 * There is no database in V1, so this hook is the only place the JD exists.
 * Every refine action sends the current object back to the server and replaces
 * it with what comes back — which is why the form input is kept too, so
 * "Regenerate" can re-run the original request.
 */
export function useJobDescription() {
  const [jobDescription, setJobDescription] = useState(null);
  const [lastInput, setLastInput] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [error, setError] = useState(null);

  const abortRef = useRef(null);

  const run = useCallback(async (action, task) => {
    // A second request supersedes whatever is still in flight.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setPendingAction(action);
    setError(null);

    try {
      const result = await task(controller.signal);
      if (controller.signal.aborted) return null;
      setJobDescription(result);
      return result;
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return null;
      setError(err.message ?? 'Something went wrong. Please try again.');
      return null;
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setPendingAction(null);
      }
    }
  }, []);

  const generate = useCallback(
    (input) => {
      setLastInput(input);
      return run('generate', (signal) => api.generate(input, signal));
    },
    [run],
  );

  const regenerate = useCallback(() => {
    if (!lastInput) return Promise.resolve(null);
    return run('regenerate', (signal) => api.regenerate(lastInput, jobDescription, signal));
  }, [run, lastInput, jobDescription]);

  const refine = useCallback(
    (action) => {
      if (!jobDescription || !lastInput) return Promise.resolve(null);
      return run(action, (signal) =>
        api.refine(action, jobDescription, lastInput.template, signal),
      );
    },
    [run, jobDescription, lastInput],
  );

  const regenerateSection = useCallback(
    (section) => {
      if (!jobDescription || !lastInput) return Promise.resolve(null);
      return run(`section:${section}`, (signal) =>
        api.regenerateSection(section, jobDescription, lastInput.template, signal),
      );
    },
    [run, jobDescription, lastInput],
  );

  /** Manual edits from the output pane. */
  const updateSection = useCallback((section, value) => {
    setJobDescription((current) => (current ? { ...current, [section]: value } : current));
  }, []);

  const updateTitle = useCallback((title) => {
    setJobDescription((current) => (current ? { ...current, title } : current));
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setJobDescription(null);
    setLastInput(null);
    setError(null);
    setPendingAction(null);
  }, []);

  return {
    jobDescription,
    error,
    pendingAction,
    isBusy: pendingAction !== null,
    isGenerating: pendingAction === 'generate' || pendingAction === 'regenerate',
    generate,
    regenerate,
    refine,
    regenerateSection,
    updateSection,
    updateTitle,
    dismissError: () => setError(null),
    reset,
  };
}
