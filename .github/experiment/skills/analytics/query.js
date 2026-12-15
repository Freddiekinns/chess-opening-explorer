#!/usr/bin/env node
/**
 * Read-only PostHog queries for the nightly runs. See SKILL.md.
 *
 *   node query.js week|events|practice|playthrough|landings [--days 28]
 *   node query.js --sql "select event, count() from events where $REAL group by event"
 *   add --print to see the SQL without sending it
 *
 * There is no key here and none to look for: the cloud environment's network
 * secret adds it to requests for eu.posthog.com. curl, not fetch, because
 * Node's fetch ignores the proxy that does this.
 */
const { execFileSync } = require('child_process');

const ENDPOINT = process.env.POSTHOG_ENDPOINT || 'https://eu.posthog.com/api/projects/283180/query/';

// Raw HogQL ignores the project's test-account filter, so it is repeated here:
// production host only, the owner's two test devices and the data-centre cities
// out. coalesce, because a null city or device would drop a real learner.
const REAL = `(properties.$host = 'openingbook.xyz'
    and not startsWith(coalesce(toString(properties.$device_id), ''), 'c21e0f5c')
    and not startsWith(coalesce(toString(properties.$device_id), ''), 'a51c7e4c')
    and coalesce(toString(properties.$geoip_city_name), '') not in
      ('The Dalles', 'Council Bluffs', 'Boardman', 'Covington', 'Ashburn'))`;

const REPORTS = {
  week: `select toStartOfWeek(timestamp) as week, count(distinct person_id) as people,
    count(distinct $session_id) as visits, countIf(event = '$pageview') as views
    from events where $REAL and $SINCE group by week order by week`,
  events: `select event, count() as n, count(distinct person_id) as people,
    toDate(min(timestamp)) as first, toDate(max(timestamp)) as last
    from events where $REAL and $SINCE group by event order by people desc`,
  practice: `select toStartOfWeek(timestamp) as week,
    countIf(event = 'practice_start') as starts, countIf(event = 'practice_complete') as completes,
    countIf(event = 'practice_abandon') as abandons,
    count(distinct if(event = 'practice_start', person_id, null)) as people_starting
    from events where $REAL and $SINCE and event like 'practice_%' group by week order by week`,
  playthrough: `select event, toString(properties.stage) as stage, count() as n,
    count(distinct person_id) as people
    from events where $REAL and $SINCE and event like 'playthrough_%'
    group by event, stage order by event, n desc`,
  landings: `select multiIf(path like '/opening/%', 'opening page', path = '/', 'home', 'other') as landing,
    multiIf(ref like '%google.%', 'google', ref in ('', '$direct'), 'direct', 'other') as source,
    count() as visits, countIf(pages > 1) as multi_page, countIf(secs < 5) as under_5s
    from (select $session_id as sid, argMin(properties.$pathname, timestamp) as path,
      coalesce(argMin(properties.$referring_domain, timestamp), '') as ref,
      countIf(event = '$pageview') as pages,
      dateDiff('second', min(timestamp), max(timestamp)) as secs
      from events where $REAL and $SINCE group by sid having pages > 0)
    group by landing, source order by visits desc`,
};

function buildSql(args) {
  const value = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
  const days = Number(value('--days') ?? 28);
  if (!Number.isInteger(days) || days < 1) throw new Error('--days must be a whole number');
  const template = value('--sql') ?? REPORTS[args[0]];
  if (!template) throw new Error(`Give --sql or one of: ${Object.keys(REPORTS).join(', ')}`);
  if (!template.includes('$REAL')) throw new Error('The SQL must filter on $REAL (see SKILL.md)');
  // Function replacers: a string one would read the SQL's own `$` as a pattern.
  return template
    .replaceAll('$REAL', () => REAL)
    .replaceAll('$SINCE', () => `timestamp >= now() - interval ${days} day`);
}

function send(sql) {
  const out = execFileSync(
    'curl',
    ['-sS', '--max-time', '60', '-w', '\n%{http_code}', '-X', 'POST', ENDPOINT]
      .concat(['-H', 'Content-Type: application/json', '--data-binary', '@-']),
    { input: JSON.stringify({ query: { kind: 'HogQLQuery', query: sql } }), encoding: 'utf8' }
  );
  const cut = out.lastIndexOf('\n');
  const status = out.slice(cut + 1);
  const text = out.slice(0, cut);
  if (status !== '200') throw new Error(`PostHog answered ${status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

function main() {
  const args = process.argv.slice(2);
  const sql = buildSql(args);
  if (args.includes('--print')) return console.log(sql);
  const { columns, results, hasMore } = send(sql);
  console.log(columns.join('\t'));
  for (const row of results) console.log(row.map((v) => v ?? '').join('\t'));
  if (hasMore) console.log('(more rows exist: HogQL stops at 100 without a LIMIT)');
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
