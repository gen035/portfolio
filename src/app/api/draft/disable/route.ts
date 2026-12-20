import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

/** Leaves Draft Mode (removes `__prerender_bypass`) and returns to the site. */
export async function GET() {
  (await draftMode()).disable();
  redirect('/');
}
