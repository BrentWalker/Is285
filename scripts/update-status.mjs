// Pulls every event from Georgia 511, keeps the ones on I-285 mainline,
// and writes status.json for the site. Needs Node 18+ and a 511GA developer key
// in the GA511_KEY environment variable (a GitHub Actions secret).
import { writeFile } from 'node:fs/promises';

const KEY = process.env.GA511_KEY;
if (!KEY) { console.log('No GA511_KEY secret yet, keeping sample data.'); process.exit(0); }

const res = await fetch(`https://511ga.org/api/v2/get/event?key=${encodeURIComponent(KEY)}&format=json`);
if (!res.ok) { console.error('511GA returned', res.status); process.exit(1); }
const events = await res.json();

const now = Math.floor(Date.now() / 1000);
const SOON = now + 45 * 86400; // look 45 days ahead for planned shutdowns

const on285 = e => /\b(I-?\s?285|Interstate 285)\b/i.test(e.RoadwayName || '')
  && !/\bramp\b/i.test(e.Description || '');               // skip ramp-only closures

// A lane is closed if 511 says full closure, or the lanes field names a lane
const blocksLanes = e => e.IsFullClosure
  || (/lane/i.test(e.LanesAffected || '') && !/^\s*(no|0)\s/i.test(e.LanesAffected || ''))
  || /lanes? (is |are )?(blocked|closed)/i.test(e.Description || '');

const slim = e => ({
  full: !!e.IsFullClosure,
  dir: e.DirectionOfTravel || '',
  type: e.EventType || '',
  desc: (e.Description || '').trim(),
  lanes: e.LanesAffected || '',
  lat: e.Latitude, lon: e.Longitude,
  ...(e.LatitudeSecondary && e.LongitudeSecondary
    ? { lat2: e.LatitudeSecondary, lon2: e.LongitudeSecondary } : {}),
  start: e.StartDate || null,
  end: e.PlannedEndDate || null,
});

const mine = events.filter(e => on285(e) && e.Latitude && e.Longitude);

const closures = mine
  .filter(e => blocksLanes(e) && (!e.StartDate || e.StartDate <= now) && (!e.PlannedEndDate || e.PlannedEndDate > now))
  .map(slim);

const upcoming = mine
  .filter(e => e.IsFullClosure && e.StartDate > now && e.StartDate < SOON)
  .sort((a, b) => a.StartDate - b.StartDate)
  .slice(0, 8)
  .map(slim);

const status = closures.some(c => c.full) ? 'yes' : closures.length ? 'kinda' : 'nah';

await writeFile('status.json', JSON.stringify({ source: '511ga', updated: now, status, closures, upcoming }, null, 2) + '\n');
console.log(`status=${status} closures=${closures.length} upcoming=${upcoming.length}`);
