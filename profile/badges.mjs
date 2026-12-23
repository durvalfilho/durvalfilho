// Busca os emblemas públicos do LeetCode e do Trailhead e grava em profile/badges.json.
// Se uma fonte falhar, mantém o que já estava salvo dela, e o workflow segue normalmente.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const here = new URL('./', import.meta.url), file = new URL('badges.json', here);
const cfg = JSON.parse(await readFile(new URL('config.json', here), 'utf8'));
const users = cfg.badges ?? {};
const old = existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {};
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
const MAX = 500; // por fonte; o card mostra até 20 e conta o resto

async function gql(url, query, variables, headers = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA, ...headers },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} respondeu ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

// Imagem já baixada antes não é baixada de novo.
const cache = new Map(Object.values(old).flatMap((s) => s?.items ?? []).map((b) => [b.src, b.img]));
async function image(src) {
  if (cache.has(src)) return cache.get(src);
  const res = await fetch(src, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`imagem ${src}: ${res.status}`);
  const buf = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82 }).toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

async function leetcode(user) {
  const d = await gql('https://leetcode.com/graphql/',
    'query($u: String!) { matchedUser(username: $u) { badges { id displayName icon creationDate } } }',
    { u: user }, { Referer: `https://leetcode.com/u/${user}/`, Origin: 'https://leetcode.com' });
  if (!d.matchedUser) throw new Error(`usuário ${user} não encontrado no LeetCode`);
  const items = d.matchedUser.badges
    .map((b) => ({ name: b.displayName, date: b.creationDate ?? null, src: new URL(b.icon, 'https://leetcode.com').href }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  return { url: `https://leetcode.com/u/${user}/`, total: items.length, items };
}

async function trailhead(slug) {
  const q = `query($slug: String, $after: String) { profile(slug: $slug) { __typename ... on PublicProfile {
    trailheadStats { ... on TrailheadProfileStats { earnedBadgesCount superbadgeCount rank { title } } }
    earnedAwards(first: 50, after: $after) {
      edges { node { ... on EarnedAwardBase { award { title type icon } } ... on EarnedAwardSelf { earnedAt award { title type icon } } } }
      pageInfo { hasNextPage endCursor } } } } }`;
  let after = null, stats = null;
  const items = [];
  do {
    const { profile } = await gql('https://profile.api.trailhead.com/graphql', q, { slug, after });
    if (profile?.__typename !== 'PublicProfile') throw new Error(`perfil ${slug} do Trailhead não está público`);
    stats = profile.trailheadStats;
    for (const { node } of profile.earnedAwards.edges)
      if (node?.award?.icon) items.push({ name: node.award.title, type: node.award.type, date: node.earnedAt?.slice(0, 10) ?? null, src: node.award.icon });
    after = profile.earnedAwards.pageInfo.hasNextPage ? profile.earnedAwards.pageInfo.endCursor : null;
  } while (after && items.length < 500);
  return { url: `https://www.salesforce.com/trailblazer/${slug}`, total: stats?.earnedBadgesCount ?? items.length, rank: stats?.rank?.title ?? null, items };
}

const SOURCES = { leetcode, trailhead };
const data = { ...old };
for (const [key, run] of Object.entries(SOURCES)) {
  if (!users[key]) { delete data[key]; continue; }
  try {
    const s = await run(users[key]);
    s.items = s.items.slice(0, MAX);
    // Uma imagem recusada não derruba a fonte inteira; ela é tentada de novo na próxima execução.
    for (const b of s.items) {
      try { b.img = await image(b.src); }
      catch (e) { console.log(`${key}: "${b.name}" sem imagem (${e.message})`); }
    }
    s.items = s.items.filter((b) => b.img);
    data[key] = s;
    console.log(`${key}: ${s.total} emblemas.`);
  } catch (e) {
    console.log(`${key}: não foi possível atualizar (${e.message}). Mantidos os dados anteriores.`);
  }
}
await writeFile(file, JSON.stringify(data, null, 1) + '\n');
