import type { Core } from '@strapi/strapi';

// Content the public website reads. The Public role gets read-only access to exactly these,
// so the site needs no API token in the browser. Anything not listed stays private.
const PUBLIC_READ = [
  'api::board.board',
  'api::competition.competition',
  'api::home.home',
  'api::lockpicking-leaderboard.lockpicking-leaderboard',
  'api::resource.resource',
  'api::sponsor.sponsor',
  'api::what-we-do.what-we-do',
];

async function grantPublicRead(strapi: Core.Strapi) {
  const role = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });
  if (!role) return;
  const perms = strapi.db.query('plugin::users-permissions.permission');
  for (const uid of PUBLIC_READ) {
    const ct = strapi.contentTypes[uid as keyof typeof strapi.contentTypes];
    if (!ct) continue;
    // Single types only have `find`; collection types have `find` and `findOne`.
    const actions = ct.kind === 'singleType' ? ['find'] : ['find', 'findOne'];
    for (const a of actions) {
      const action = `${uid}.${a}`;
      const found = await perms.findOne({ where: { action, role: role.id } });
      if (!found) await perms.create({ data: { action, role: role.id } });
    }
  }
}

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await grantPublicRead(strapi);
  },
};
