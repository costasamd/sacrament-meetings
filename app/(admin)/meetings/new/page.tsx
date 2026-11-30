import MeetingForm from '../meeting-form';
import { createMeeting } from '@/lib/actions';
import { Suspense } from 'react';


export default function NewMeetingPage() {
  return(
    <Suspense fallback={<p>Loading... </p>}>
      <MeetingForm action={createMeeting} submitLabel="Create meeting" />;
    </Suspense>
  )
}