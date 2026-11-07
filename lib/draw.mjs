// Assigns every giver a receiver so that nobody draws themselves and no
// forbidden pair ("giver>receiver") is used. Returns { giverId: receiverId }
// or null when no valid draw exists (or none was found within the step budget).
export function drawAssignments(ids, forbidden = new Set(), rng = Math.random, maxSteps = 200_000) {
  const allowed = (g, r) => g !== r && !forbidden.has(`${g}>${r}`);
  const options = new Map(ids.map((g) => [g, ids.filter((r) => allowed(g, r)).length]));
  if ([...options.values()].some((n) => n === 0)) return null;

  for (let attempt = 0; attempt < 10; attempt++) {
    // Most-constrained givers first; the shuffle keeps ties random.
    const givers = shuffle(ids, rng).sort((a, b) => options.get(a) - options.get(b));
    const used = new Set();
    const result = {};
    let steps = 0;

    const solve = (i) => {
      if (i === givers.length) return true;
      if (++steps > maxSteps) return false;
      const g = givers[i];
      for (const r of shuffle(ids, rng)) {
        if (used.has(r) || !allowed(g, r)) continue;
        used.add(r);
        result[g] = r;
        if (solve(i + 1)) return true;
        used.delete(r);
        delete result[g];
      }
      return false;
    };

    if (solve(0)) return result;
  }
  return null;
}

function shuffle(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
