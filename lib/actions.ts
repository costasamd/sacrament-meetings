'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  addMeeting,
  updateMeeting as modifyMeeting,
  deleteMeeting as removeMeeting,
} from './meeting-db';
import type { SacramentMeeting } from './types';

export type State = {
  message?: string | null;
  errors?: Record<string, string[] | undefined>;
};

const MeetingFormSchema = z.object({
  date: z.string().min(1, 'Date is required.'),
  meetingType: z.string().min(1, 'Meeting type is required.'),
  presiding: z.string().min(2, 'Presiding is required.'),
  conducting: z.string().min(2, 'Conducting is required.'),
  openingHymnTitle: z.string().min(1, 'Hymn title is required.'),
  openingHymnNumber: z.coerce.number().int().positive('Hymn number is required.'),
  openingPrayer: z.string().min(2, 'Opening prayer is required.'),
  sacramentHymnTitle: z.string().min(1, 'Hymn title is required.'),
  sacramentHymnNumber: z.coerce.number().int().positive('Hymn number is required.'),
  closingHymnTitle: z.string().min(1, 'Hymn title is required.'),
  closingHymnNumber: z.coerce.number().int().positive('Hymn number is required.'),
  closingPrayer: z.string().min(2, 'Closing prayer is required.'),
  announcements: z.string().optional(),
  wardBusiness: z.string().optional(),
  speakers: z.string().optional(),
});

const lines = (text?: string) =>
  (text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

function parseForm(formData: FormData) {
  return MeetingFormSchema.safeParse({
    ...Object.fromEntries(formData),
    // checkbox: only present in FormData when ticked
  });
}

function toMeetingData(
  f: z.infer<typeof MeetingFormSchema>,
  formData: FormData
): Omit<SacramentMeeting, 'id'> {
  return {
    date: f.date,
    meetingType: f.meetingType,
    presiding: f.presiding,
    conducting: f.conducting,
    announcements: lines(f.announcements),
    openingHymn: { title: f.openingHymnTitle, number: f.openingHymnNumber },
    openingPrayer: f.openingPrayer,
    wardBusiness: lines(f.wardBusiness).map((description) => ({ description })),
    stakeBusiness: formData.get('stakeBusiness') === 'on',
    sacramentHymn: { title: f.sacramentHymnTitle, number: f.sacramentHymnNumber },
    speakers: lines(f.speakers).map((line) => {
      const [name, type, topic] = line.split('|').map((p) => p.trim());
      return { name, type: type || 'speaker', topic: topic ?? '' };
    }),
    closingHymn: { title: f.closingHymnTitle, number: f.closingHymnNumber },
    closingPrayer: f.closingPrayer,
  } as unknown as Omit<SacramentMeeting, 'id'>;
}

const isDuplicateDate = (e: unknown) => (e as { code?: string })?.code === '23505';

export async function createMeeting(
  prevState: State,
  formData: FormData
): Promise<State> {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return {
      message: 'Please fix the errors below.',
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await addMeeting(toMeetingData(parsed.data, formData));
  } catch (error) {
    console.error('createMeeting failed:', error);
    if (isDuplicateDate(error)) {
      return {
        message: 'Please fix the errors below.',
        errors: { date: ['A meeting already exists for this date.'] },
      };
    }
    throw new Error('Could not create the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(
  id: string,
  prevState: State,
  formData: FormData
): Promise<State> {
  const meetingId = Number(id);
  if (!Number.isInteger(meetingId)) {
    return { message: 'Invalid meeting id.' };
  }

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return {
      message: 'Please fix the errors below.',
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const update = await modifyMeeting(meetingId, toMeetingData(parsed.data, formData));

    if(!update){
        return {message: 'That meeting no longer exists.'}
    }
  } catch (error) {
    console.error('updateMeeting failed:', error);
    if (isDuplicateDate(error)) {
      return {
        message: 'Please fix the errors below.',
        errors: { date: ['A meeting already exists for this date.'] },
      };
    }
    throw new Error('Could not update the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function deleteMeeting(id: string) {
  const meetingId = Number(id);
  if (!Number.isInteger(meetingId)) {
    throw new Error('Invalid meeting id.');
  }

  try {
    await removeMeeting(meetingId);
  } catch (error) {
    console.error('deleteMeeting failed:', error);
    throw new Error('Could not delete the meeting. Please try again.');
  }

  revalidatePath('/meetings');
}