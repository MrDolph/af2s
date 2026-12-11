/* Browser-local notebook validation, shared by load, import and regression checks. */
(function (root) {
  'use strict';
  const statuses = ['Not started', 'In progress', 'Completed', 'Failed', 'Validated'];
  const tiers = ['Exploratory', 'Candidate for manuscript', 'Manuscript-ready'];
  const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const text = (value, max = 100000) => typeof value === 'string' && value.length <= max;
  const date = value => text(value, 64) && Number.isFinite(Date.parse(value));
  const evidence = (entry, exercise) => entry.status === 'Validated'
    && entry.checks.length === exercise.checks.length && entry.notes.trim().length >= 20;

  function parse(value, exercises, requireSchema = false) {
    if (!plain(value) || (requireSchema && value.schema !== 'qe-practice-v1')
      || !plain(value.ex) || !Array.isArray(value.logs) || !Array.isArray(value.fixes)
      || value.logs.length > 10000 || value.fixes.length > 10000) throw Error('Invalid notebook');
    const ex = {};
    for (const [key, entry] of Object.entries(value.ex)) {
      const i = Number(key);
      if (!Number.isInteger(i) || String(i) !== key || i < 0 || i >= exercises.length
        || !plain(entry) || !statuses.includes(entry.status) || !tiers.includes(entry.quality)
        || !Array.isArray(entry.checks) || !text(entry.notes)
        || new Set(entry.checks).size !== entry.checks.length
        || entry.checks.some(n => !Number.isInteger(n) || n < 0 || n >= exercises[i].checks.length)
        || (entry.updated !== undefined && !date(entry.updated))) throw Error('Invalid progress');
      if ((entry.status === 'Validated' || entry.quality === 'Manuscript-ready')
        && !evidence(entry, exercises[i])) throw Error('Missing validation evidence');
      ex[key] = { status: entry.status, quality: entry.quality, checks: [...entry.checks], notes: entry.notes,
        ...(entry.updated ? { updated: entry.updated } : {}) };
    }
    const ids = new Set();
    const logs = value.logs.map(entry => {
      if (!plain(entry) || !text(entry.id, 128) || !/^[\w-]+$/.test(entry.id) || ids.has(entry.id)
        || !date(entry.date) || !tiers.slice(0, 2).includes(entry.tier)
        || !Array.isArray(entry.values) || entry.values.length !== 10
        || entry.values.some(v => !text(v))) throw Error('Invalid research log');
      ids.add(entry.id);
      return { id: entry.id, date: entry.date, tier: entry.tier, values: [...entry.values] };
    });
    const fixes = value.fixes.map(entry => {
      if (!plain(entry) || !date(entry.date) || !text(entry.text)) throw Error('Invalid fix');
      return { date: entry.date, text: entry.text };
    });
    return { ex, logs, fixes };
  }
  const api = { parse, statuses, key: 'af2s-qe-lab-v1' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QuantumNotebook = api;
})(globalThis);
