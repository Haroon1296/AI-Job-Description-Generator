import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  LIMITS,
  WORK_ARRANGEMENTS,
  emptyJobInput,
  generateInputSchema,
} from '@jd/shared';
import { Field } from './Field.jsx';
import { TagInput } from './TagInput.jsx';
import { ListInput } from './ListInput.jsx';
import { TemplateSelector } from './TemplateSelector.jsx';
import { Spinner } from './Spinner.jsx';

/**
 * The job information form.
 *
 * Validation uses the same Zod schema the API validates against, so the client
 * cannot submit something the server would reject for a different reason.
 */
export function JobForm({ onSubmit, isBusy }) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(generateInputSchema),
    defaultValues: emptyJobInput,
    mode: 'onSubmit',
  });

  const selectClass = 'input appearance-none bg-white';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Basic information
        </h2>

        <Field label="Job title" htmlFor="title" error={errors.title?.message}>
          <input
            id="title"
            className="input"
            placeholder="Senior Laravel Developer"
            autoComplete="off"
            {...register('title')}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Department" htmlFor="department" error={errors.department?.message}>
            <input id="department" className="input" placeholder="Engineering" {...register('department')} />
          </Field>

          <Field label="Location" htmlFor="location" error={errors.location?.message}>
            <input id="location" className="input" placeholder="Karachi, Pakistan" {...register('location')} />
          </Field>

          <Field label="Experience level" htmlFor="experienceLevel">
            <select id="experienceLevel" className={selectClass} {...register('experienceLevel')}>
              <option value="">Not specified</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Years of experience"
            htmlFor="yearsOfExperience"
            error={errors.yearsOfExperience?.message}
          >
            <input id="yearsOfExperience" className="input" placeholder="5+ years" {...register('yearsOfExperience')} />
          </Field>

          <Field label="Employment type" htmlFor="employmentType">
            <select id="employmentType" className={selectClass} {...register('employmentType')}>
              <option value="">Not specified</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Work arrangement" htmlFor="workArrangement">
            <select id="workArrangement" className={selectClass} {...register('workArrangement')}>
              <option value="">Not specified</option>
              {WORK_ARRANGEMENTS.map((arrangement) => (
                <option key={arrangement} value={arrangement}>
                  {arrangement}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Skills</h2>

        <Controller
          name="skills"
          control={control}
          render={({ field }) => (
            <Field label="Required skills" htmlFor="skills" error={errors.skills?.message}>
              <TagInput
                id="skills"
                value={field.value}
                onChange={field.onChange}
                max={LIMITS.skills}
                placeholder="PHP, Laravel, MySQL…"
              />
            </Field>
          )}
        />
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Responsibilities <span className="font-normal normal-case text-slate-400">(optional)</span>
        </h2>

        <Controller
          name="responsibilities"
          control={control}
          render={({ field }) => (
            <Field
              label="Add your own, or leave empty"
              htmlFor="responsibilities"
              error={errors.responsibilities?.message}
              hint="Leave this empty and the AI will infer responsibilities from the title and skills."
            >
              <ListInput
                id="responsibilities"
                value={field.value}
                onChange={field.onChange}
                max={LIMITS.responsibilities}
                placeholder="Design and build REST APIs"
              />
            </Field>
          )}
        />
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Company <span className="font-normal normal-case text-slate-400">(optional)</span>
        </h2>

        <Field label="Company name" htmlFor="companyName" error={errors.companyName?.message}>
          <input id="companyName" className="input" placeholder="ABC Technologies" {...register('companyName')} />
        </Field>

        <Field
          label="Company description"
          htmlFor="companyDescription"
          error={errors.companyDescription?.message}
          hint={`Up to ${LIMITS.companyDescription.toLocaleString()} characters.`}
        >
          <textarea
            id="companyDescription"
            rows={3}
            className="input resize-y"
            placeholder="ABC Technologies builds modern SaaS products for businesses worldwide."
            {...register('companyDescription')}
          />
        </Field>
      </section>

      <section className="border-t border-slate-200 pt-5">
        <Controller
          name="template"
          control={control}
          render={({ field }) => <TemplateSelector value={field.value} onChange={field.onChange} />}
        />
      </section>

      <div className="flex gap-2 border-t border-slate-200 pt-5">
        <button type="submit" className="btn-primary flex-1" disabled={isBusy}>
          {isBusy ? (
            <>
              <Spinner />
              Generating…
            </>
          ) : (
            'Generate Job Description'
          )}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => reset(emptyJobInput)}
          disabled={isBusy}
        >
          Clear
        </button>
      </div>
    </form>
  );
}
