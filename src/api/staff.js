// Staff-facing endpoints of apps.candidates (eligibility lists): a staff
// member's own status, and the institution's notice board. Signed-in staff of
// the institution only; no reasons are shown on the board.
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;

/** → [{ examination{id,title,year}, class, eligible, reason, enrolled }] on published lists. */
export async function getMyEligibility(slug) {
    const { data } = await client.get(`${base(slug)}/my-eligibility/`);
    return data;
}

/** → { eligibility_lists: [{ id, examination, year, published_at }], notices: [{ id, title, body, published_at, examination }] } */
export async function getNoticeBoard(slug) {
    const { data } = await client.get(`${base(slug)}/notice-board/`);
    return data;
}

/** → { examination, published_at, entries: [{ file_number, full_name, class, eligible }] } */
export async function getPublishedList(slug, listId) {
    const { data } = await client.get(`${base(slug)}/notice-board/eligibility-lists/${listId}/`);
    return data;
}
