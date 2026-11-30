'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import type { State } from '@/lib/actions';
import type { SacramentMeeting } from '@/lib/types';

type Props = {
  action: (prevState: State, formData: FormData) => Promise<State>;
  meeting?: SacramentMeeting;
  submitLabel: string;
};

const initialState: State = { message: null, errors: {} };

const inputBase =
  'block w-full rounded-md border bg-white px-3 py-2 text-slate-900 shadow-sm ' +
  'focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/40';

const fieldsetClass = 'rounded-md border border-slate-300 bg-white p-4';
const legendClass = 'px-2 text-lg font-semibold text-slate-900';

function TextField({
  name, label, type = 'text', defaultValue, errors, multiline = false, hint,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string | number;
  errors?: string[];
  multiline?: boolean;
  hint?: string;
}) {
  const errorId = `${name}-error`;
  const hasError = Boolean(errors?.length);
  const common = {
    id: name,
    name,
    defaultValue,
    'aria-describedby': errorId,
    'aria-invalid': hasError ? true : undefined,
    className: `${inputBase} ${hasError ? 'border-red-700' : 'border-slate-500'}`,
  } as const;

  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {hint && <p className="mb-1 text-sm text-slate-600">{hint}</p>}
      {multiline ? <textarea rows={4} {...common} /> : <input type={type} {...common} />}
      <div id={errorId} aria-live="polite" className="mt-1 text-sm font-medium text-red-700">
        {errors?.map((e) => <p key={e}>{e}</p>)}
      </div>
    </div>
  );
}

export default function MeetingForm({ action, meeting, submitLabel }: Props) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const e = state.errors ?? {};

  return (
    <form
      action={formAction}
      className="mx-auto max-w-3xl space-y-6 rounded-lg border border-slate-300 bg-slate-100 p-6 shadow-sm"
    >
      <div aria-live="polite">
        {state.message && (
          <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-red-800">
            {state.message}
          </p>
        )}
      </div>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Meeting details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="date" label="Date" type="date" defaultValue={meeting?.date} errors={e.date} />
          <TextField name="meetingType" label="Meeting type" defaultValue={meeting?.meetingType} errors={e.meetingType} />
          <TextField name="presiding" label="Presiding" defaultValue={meeting?.presiding} errors={e.presiding} />
          <TextField name="conducting" label="Conducting" defaultValue={meeting?.conducting} errors={e.conducting} />
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Opening</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="openingHymnTitle" label="Opening hymn title" defaultValue={meeting?.openingHymn?.title} errors={e.openingHymnTitle} />
          <TextField name="openingHymnNumber" label="Opening hymn number" type="number" defaultValue={meeting?.openingHymn?.number} errors={e.openingHymnNumber} />
          <TextField name="openingPrayer" label="Opening prayer" defaultValue={meeting?.openingPrayer} errors={e.openingPrayer} />
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Sacrament</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="sacramentHymnTitle" label="Sacrament hymn title" defaultValue={meeting?.sacramentHymn?.title} errors={e.sacramentHymnTitle} />
          <TextField name="sacramentHymnNumber" label="Sacrament hymn number" type="number" defaultValue={meeting?.sacramentHymn?.number} errors={e.sacramentHymnNumber} />
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Closing</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="closingHymnTitle" label="Closing hymn title" defaultValue={meeting?.closingHymn?.title} errors={e.closingHymnTitle} />
          <TextField name="closingHymnNumber" label="Closing hymn number" type="number" defaultValue={meeting?.closingHymn?.number} errors={e.closingHymnNumber} />
          <TextField name="closingPrayer" label="Closing prayer" defaultValue={meeting?.closingPrayer} errors={e.closingPrayer} />
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Program</legend>
        <div className="space-y-4">
          <TextField
            name="announcements"
            label="Announcements"
            hint="One per line."
            multiline
            defaultValue={meeting?.announcements?.join('\n')}
            errors={e.announcements}
          />
          <TextField
            name="wardBusiness"
            label="Ward business"
            hint="One item per line."
            multiline
            defaultValue={meeting?.wardBusiness?.map((w) => w.description).join('\n')}
            errors={e.wardBusiness}
          />
          <TextField
            name="speakers"
            label="Speakers"
            hint="One per line: Name | speaker | Topic"
            multiline
            defaultValue={meeting?.speakers?.map((s) => `${s.name} | ${s.type} | ${s.topic}`).join('\n')}
            errors={e.speakers}
          />
          <div className="flex items-center gap-2">
            <input
              id="stakeBusiness"
              name="stakeBusiness"
              type="checkbox"
              defaultChecked={meeting?.stakeBusiness}
              className="h-4 w-4 rounded border-slate-500 text-blue-700 focus:ring-2 focus:ring-blue-700/40"
            />
            <label htmlFor="stakeBusiness" className="text-sm font-medium text-slate-800">
              Stake business
            </label>
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-700/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Saving...' : submitLabel}
        </button>
        <Link
          href="/meetings"
          className="rounded-md border border-slate-500 bg-white px-4 py-2 text-center font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}