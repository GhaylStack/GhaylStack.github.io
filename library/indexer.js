/* Pure functions, shared between the browser catalog and the offline checks. */
(() => {
  'use strict';
  const fold = value => String(value ?? '').normalize('NFKD').toLowerCase()
    .replace(/[\p{M}\u0640\u200e\u200f]/gu, '')
    .replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ة/g, 'ه')
    .replace(/[٠-٩۰-۹]/g, n => String(n.charCodeAt(0) & 15))
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();

  // Each handbook owns its index format. Resolve only a single, known topic
  // segment, never a server-supplied host, query, redirect or parent path.
  function read(rows, prefix, locale) {
    if (!Array.isArray(rows) || !rows.length) throw new Error('Missing handbook');
    const root = prefix + '/docs/' + locale + '/';
    const seen = new Set();
    return rows.map(item => {
      const url = item?.url;
      if (typeof url !== 'string' || typeof item.title !== 'string' || !item.title.trim()
          || typeof item.description !== 'string' || typeof item.text !== 'string') {
        throw new Error('Malformed guide');
      }
      const tail = url.startsWith(root) ? url.slice(root.length) : url;
      const topic = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/(?:index\.html)?$/.exec(tail)?.[1];
      if (!topic || seen.has(topic)) throw new Error('Unexpected guide path');
      seen.add(topic);
      return {topic, title:item.title, description:item.description,
        text:item.text, aliases:item.aliases || '', url:root + topic + '/'};
    });
  }

  function prepare(product, rows, alternate = []) {
    const translations = new Map(alternate.map(item => [item.topic, item]));
    return rows.map(row => {
      const peer = translations.get(row.topic);
      const title = fold(row.title);
      const summary = fold([row.topic, row.aliases, row.description, peer?.title,
        peer?.description, product.name, product.aliases, product.topics?.[row.topic]].join(' '));
      const subjects = fold([row.topic, product.topics?.[row.topic]].join(' '));
      return {product:product.id, name:product.name, ...row, fields:[title,summary,fold(row.text),subjects]};
    });
  }

  function find(records, input, scope) {
    const query = fold(input);
    const terms = [...new Set(query.split(' ').filter(Boolean))];
    const matches = [];
    for (const item of records) {
      if (scope !== 'all' && scope !== item.product) continue;
      const [title, summary, body, subjects] = item.fields;
      let score = query ? (title === query ? 130 : title.startsWith(query) ? 60 : title.includes(query) ? 35 : 0)
        : (item.topic === 'quickstart' ? 2 : item.topic === 'introduction' ? 1 : 0);
      let hit = true;
      if (query && (' ' + subjects + ' ').includes(' ' + query + ' ')) score += 90;
      for (const term of terms) {
        if (title.includes(term)) score += 20;
        else if (summary.includes(term)) score += 8;
        else if (body.includes(term)) score++;
        else { hit = false; break; }
      }
      if (hit) matches.push({item, score});
    }
    return matches.sort((a,b) => b.score-a.score).map(entry => entry.item);
  }
  globalThis.GhaylGuides = Object.freeze({fold, read, prepare, find});
})();
