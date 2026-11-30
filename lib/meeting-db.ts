import { neon } from '@neondatabase/serverless';
import { SacramentMeeting } from './types';

const sql = neon(process.env.DATABASE_URL!);

const ITEMS_PER_PAGE = 5;

export async function getMeetings(
  query: string = '',
  currentPage: number = 1
): Promise<SacramentMeeting[]> {
  const searchTerm = `%${query}%`;
  const offset = (Math.max(1, Math.floor(currentPage) || 1) -1) * ITEMS_PER_PAGE;

  const rows = await sql`
    SELECT
      id,
      to_char(date, 'YYYY-MM-DD') AS "date",
      meeting_type                AS "meetingType",
      presiding, conducting, announcements,
      opening_hymn                AS "openingHymn",
      opening_prayer              AS "openingPrayer",
      ward_business               AS "wardBusiness",
      stake_business              AS "stakeBusiness",
      sacrament_hymn              AS "sacramentHymn",
      speakers,
      closing_hymn                AS "closingHymn",
      closing_prayer              AS "closingPrayer"
    FROM meetings
    WHERE
      presiding     ILIKE ${searchTerm}
      OR conducting ILIKE ${searchTerm}
      OR meeting_type ILIKE ${searchTerm}
      OR speakers::text ILIKE ${searchTerm}
    ORDER BY date DESC
    LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
  `;
  return rows as unknown as SacramentMeeting[];
}

export async function getMeetingsTotalPages(
  query: string = ''
): Promise<number> {
  const searchTerm = `%${query}%`;
  const rows = await sql`
    SELECT COUNT(*) FROM meetings
    WHERE
      presiding     ILIKE ${searchTerm}
      OR conducting ILIKE ${searchTerm}
      OR meeting_type ILIKE ${searchTerm}
      OR speakers::text ILIKE ${searchTerm}
  `;
  return Math.ceil(Number(rows[0].count) / ITEMS_PER_PAGE);
}

export async function getMeetingById(
  id: number
): Promise<SacramentMeeting | null> {
  const rows = await sql`
    SELECT
      id,
      to_char(date, 'YYYY-MM-DD') AS "date",
      meeting_type                AS "meetingType",
      presiding, conducting, announcements,
      opening_hymn                AS "openingHymn",
      opening_prayer              AS "openingPrayer",
      ward_business               AS "wardBusiness",
      stake_business              AS "stakeBusiness",
      sacrament_hymn              AS "sacramentHymn",
      speakers,
      closing_hymn                AS "closingHymn",
      closing_prayer              AS "closingPrayer"
    FROM meetings WHERE id = ${id}
  `;
  return (rows[0] as unknown as SacramentMeeting) ?? null;
}

export async function getMeetingByDate(isoDate: string): Promise<SacramentMeeting | null>{
  const rows = await sql`
    SELECT
      id,
      to_char(date, 'YYYY-MM-DD') AS "date",
      meeting_type                AS "meetingType",
      presiding, conducting, announcements,
      opening_hymn                AS "openingHymn",
      opening_prayer              AS "openingPrayer",
      ward_business               AS "wardBusiness",
      stake_business              AS "stakeBusiness",
      sacrament_hymn              AS "sacramentHymn",
      speakers,
      closing_hymn                AS "closingHymn",
      closing_prayer              AS "closingPrayer"
      FROM meetings WHERE date = ${isoDate}
    `
  return (rows[0] as unknown as SacramentMeeting) ?? null;
}


// Mutation stubs

export async function addMeeting(
  data: Omit<SacramentMeeting, 'id'>
): Promise<SacramentMeeting> {
  const create = await sql`
  INSERT INTO meetings (date, meeting_type, 
  presiding, conducting, announcements, 
  opening_hymn, opening_prayer, ward_business, stake_business,
  sacrament_hymn, speakers, closing_hymn, closing_prayer ) VALUES (
  ${data.date}, ${data.meetingType}, ${data.presiding}, ${data.conducting}, ${data.announcements}, 
  ${data.openingHymn}, ${data.openingPrayer}, ${JSON.stringify(data.wardBusiness)}::jsonb, ${data.stakeBusiness}, ${data.sacramentHymn},
  ${JSON.stringify(data.speakers)}::jsonb, ${data.closingHymn}, ${data.closingPrayer})
  RETURNING id,
      to_char(date, 'YYYY-MM-DD') AS "date",
      meeting_type                AS "meetingType",
      presiding, conducting, announcements,
      opening_hymn                AS "openingHymn",
      opening_prayer              AS "openingPrayer",
      ward_business               AS "wardBusiness",
      stake_business              AS "stakeBusiness",
      sacrament_hymn              AS "sacramentHymn",
      speakers,
      closing_hymn                AS "closingHymn",
      closing_prayer              AS "closingPrayer"
  `;

  const row = create[0];

  if(!row) {
    throw new Error('addMeeting to database failed');
  }

  return row as unknown as SacramentMeeting;

}

export async function updateMeeting(
  id: number,
  updates: Partial<SacramentMeeting>
): Promise<SacramentMeeting | null> {

  const update = await sql`
  UPDATE meetings 
  SET date = COALESCE (${updates.date}, date),
  meeting_type = COALESCE (${updates.meetingType}, meeting_type),
  presiding = COALESCE (${updates.presiding}, presiding),
  conducting = COALESCE (${updates.conducting}, conducting),
  announcements = COALESCE (${updates.announcements}, announcements),
  opening_hymn = COALESCE (${updates.openingHymn}, opening_hymn),
  opening_prayer = COALESCE (${updates.openingPrayer}, opening_prayer),
  ward_business = COALESCE (${JSON.stringify(updates.wardBusiness)}::jsonb, ward_business),
  stake_business = COALESCE (${updates.stakeBusiness}, stake_business),
  sacrament_hymn = COALESCE (${updates.sacramentHymn}, sacrament_hymn),
  speakers = COALESCE (${JSON.stringify(updates.speakers)}::jsonb, speakers),
  closing_hymn = COALESCE (${updates.closingHymn}, closing_hymn),
  closing_prayer = COALESCE (${updates.closingPrayer}, closing_prayer)
  WHERE id = ${id}
  RETURNING id,
      to_char(date, 'YYYY-MM-DD') AS "date",
      meeting_type                AS "meetingType",
      presiding, conducting, announcements,
      opening_hymn                AS "openingHymn",
      opening_prayer              AS "openingPrayer",
      ward_business               AS "wardBusiness",
      stake_business              AS "stakeBusiness",
      sacrament_hymn              AS "sacramentHymn",
      speakers,
      closing_hymn                AS "closingHymn",
      closing_prayer              AS "closingPrayer"
  `;

  const row = update[0];

  return row ? (row as unknown as SacramentMeeting):null;
}

export async function deleteMeeting(id: number): Promise<boolean> {

  const remove = await sql`
    DELETE FROM meetings 
    WHERE id = ${id}
    RETURNING id 
  `;
  
    return remove.length > 0;
  
}
