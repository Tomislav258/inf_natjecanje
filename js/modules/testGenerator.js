/** InfLiga: nasumičan odabir bez ponavljanja, uvijek 10–30 pitanja. */
function randomIndex(max, random) { return Math.min(max - 1, Math.floor(random() * max)); }

/** Za testiranje je moguće proslijediti deterministički random. */
export function generateQuestions(bank, { count, grade, levels, years, mode = 'recent' }, random = Math.random) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < 10 || n > 30) throw new Error('Odaberi cijeli broj pitanja od 10 do 30.');
  if (!grade || !Array.isArray(levels) || !levels.length || !Array.isArray(years) || !years.length)
    throw new Error('Odaberi razred, najmanje jednu razinu i najmanje jednu godinu.');
  if (!['recent', 'uniform', 'balanced'].includes(mode)) throw new Error('Nepoznat način odabira.');
  const pool = bank.filter(q => q.verified === true && String(q.grade) === String(grade)
    && levels.includes(q.level) && years.includes(Number(q.year)));
  const ids = new Set(pool.map(q => q.id));
  if (ids.size !== pool.length) throw new Error('U bazi postoje duplikati pitanja.');
  if (pool.length < n) throw new Error(`Za odabrane filtre dostupno je samo ${pool.length} potvrđenih pitanja. Odaberi druge filtre.`);
  const remaining = [...pool];
  const result = [];
  const yearCounts = new Map();
  const oldest = Math.min(...remaining.map(q => q.year));
  while (result.length < n) {
    const weights = remaining.map(q => {
      if (mode === 'uniform') return 1;
      if (mode === 'balanced') return 1 / (1 + (yearCounts.get(q.year) || 0) * 100);
      return 1 + (q.year - oldest);
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let ticket = Math.max(0, Math.min(0.999999999999, random())) * total;
    let index = weights.findIndex(weight => (ticket -= weight) < 0);
    if (index < 0) index = remaining.length - 1;
    const [chosen] = remaining.splice(index, 1);
    result.push(chosen);
    yearCounts.set(chosen.year, (yearCounts.get(chosen.year) || 0) + 1);
  }
  return result;
}
