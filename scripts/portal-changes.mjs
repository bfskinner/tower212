import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

// Run after editing the tracker and before committing. Compare against the
// published baseline, so repeated runs on the same edit never duplicate it.
const path = 'src/data/portal.json';
const previous = JSON.parse(execFileSync('git', ['show', 'HEAD:' + path], { encoding: 'utf8' }));
const current = JSON.parse(readFileSync(path, 'utf8'));
const key = p => p.addedAt + '|' + p.name;
const baseline = new Map(previous.players.map(p => [key(p), p]));
if (baseline.size !== previous.players.length) throw Error('Ambiguous player identity');
if (!Number.isFinite(Date.parse(current.checked))) throw Error('Missing review time');
for (const player of current.players) {
  const prior = current.season === previous.season && baseline.get(key(player));
  const returned = player.group === 'Returned';
  if (returned && (player.status !== 'Staying at USF' ||
      !['Outgoing', 'Returned'].includes(prior?.group))) {
    throw Error('A return must resolve an outgoing listing for ' + player.name);
  }
  const changes = [...(prior?.statusChanges ?? [])];
  if (prior && prior.status !== player.status) {
    if (Date.parse(current.checked) <= Date.parse(previous.checked)) throw Error('Refresh checked before recording changes');
    changes.push({
      at: current.checked,
      from: prior.status,
      to: player.status,
      ...(returned ? { url: player.url } : {}),
    });
    console.log(player.name, prior.status, 'to', player.status);
  }
  if (changes.length) player.statusChanges = changes;
  else delete player.statusChanges;
}
writeFileSync(path, JSON.stringify(current, null, 2) + '\n');
