import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import MeetingForm from '../../meeting-form';
import { getMeetingById } from '@/lib/meeting-db';
import { updateMeeting } from '@/lib/actions';

async function EditMeetingContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const meeting = await getMeetingById(numericId);

  if (!meeting) {
    notFound();
  }

  const updateMeetingWithId = updateMeeting.bind(null, id);

  return (
    <MeetingForm
      action={updateMeetingWithId}
      meeting={meeting}
      submitLabel="Update Meeting"
    />
  );
}

export default function EditMeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <h1>Edit Meeting</h1>
      <Suspense fallback={<p>Loading meeting details...</p>}>
        <EditMeetingContent params={params} />
      </Suspense>
    </div>
  );
}
