import { SacramentMeeting } from "@/lib/types";
import { deleteMeeting } from "@/lib/actions";
import Link from "next/link";

interface MeetingCardProps {
  meeting: SacramentMeeting;
}

export default function MeetingCard({ meeting }: MeetingCardProps) {
  const deleteMeetingWithId = deleteMeeting.bind(null, String(meeting.id));

  return (
    <article className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            {meeting.meetingType}
          </h2>
          <time
            dateTime={meeting.date}
            className="text-sm font-medium text-slate-700"
          >
            {meeting.date}
          </time>
        </div>
        <p className="text-sm text-slate-700">
          <span className="font-medium text-slate-900">Presiding:</span>{" "}
          {meeting.presiding}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <Link
          href={`/meetings/${meeting.id}`}
          aria-label={`View details for ${meeting.meetingType} on ${meeting.date}`}
          className="text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          View Details
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/meetings/${meeting.id}/edit`}
            aria-label={`Edit ${meeting.meetingType} on ${meeting.date}`}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Edit
          </Link>

          <form action={deleteMeetingWithId}>
            <button
              type="submit"
              aria-label={`Delete ${meeting.meetingType} on ${meeting.date}`}
              className="rounded-md bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
            >
              Delete
            </button>
          </form>
        </div>
      </div>
    </article>
  );
}
