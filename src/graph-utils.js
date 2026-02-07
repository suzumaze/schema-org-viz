/**
 * Graph utility functions for Schema.org type hierarchy.
 */

const PAL = ["#e94560","#0fbf8f","#e9a025","#7b68ee","#e06080","#20b2aa","#d4a05a","#c770f0"];

export function getDepth(schema, t) {
  let d = 0, c = t;
  while (schema[c]?.parent) { c = schema[c].parent; d++; }
  return d;
}

export function getChain(schema, t) {
  const c = []; let x = t;
  while (x) { c.unshift(x); x = schema[x]?.parent; }
  return c;
}

export function getChildren(schema, t) {
  return Object.keys(schema).filter(k => schema[k].parent === t).sort();
}

export function col(schema, t) {
  return PAL[getDepth(schema, t) % PAL.length];
}

/**
 * Build the visible subgraph centered on a focus type.
 */
export function buildGraph(schema, focus, showExp) {
  const vis = new Set();
  const chain = getChain(schema, focus);

  // Show full ancestor chain
  chain.forEach(t => vis.add(t));

  // Show children and grandchildren
  getChildren(schema, focus).forEach(c => {
    vis.add(c);
    getChildren(schema, c).forEach(gc => vis.add(gc));
  });

  // Show siblings
  if (schema[focus]?.parent) {
    getChildren(schema, schema[focus].parent).forEach(s => vis.add(s));
  }

  const nodes = [...vis].map(id => ({
    id,
    depth: getDepth(schema, id),
    pc: (schema[id]?.own || []).length,
    isF: id === focus,
    isA: chain.includes(id) && id !== focus,
    isPending: schema[id]?.isPending || false,
  }));

  const ns = new Set(nodes.map(n => n.id));

  // Inheritance links
  const links = nodes
    .filter(n => schema[n.id]?.parent && ns.has(schema[n.id].parent))
    .map(n => ({ source: schema[n.id].parent, target: n.id, type: "inh" }));

  // Expected type links
  if (showExp) {
    const seen = new Set();
    for (const p of (schema[focus]?.own || [])) {
      for (const r of (p.r || [])) {
        if (ns.has(r) && r !== focus) {
          const k = `${focus}->${r}`;
          if (!seen.has(k)) {
            seen.add(k);
            links.push({ source: focus, target: r, type: "exp", prop: p.n });
          }
        }
      }
    }
  }

  return { nodes, links };
}

/**
 * Generate a JSON-LD sample for a given type.
 */
export function genJsonLd(schema, type) {
  const t = schema[type];
  if (!t) return null;
  const o = { "@context": "https://schema.org", "@type": type };
  const chain = getChain(schema, type);
  const all = chain.flatMap(a => (schema[a]?.own || [])).slice(0, 12);

  for (const p of all) {
    const pr = (p.r || []).filter(r => !schema[r]);
    const tr = (p.r || []).filter(r => schema[r]);
    if (pr.some(r => ["Text","URL"].includes(r))) {
      o[p.n] = p.n === "url" ? "https://example.com"
             : p.n === "email" ? "info@example.com"
             : `Example ${p.n}`;
    } else if (pr.some(r => ["Date","DateTime"].includes(r))) {
      o[p.n] = "2025-01-01";
    } else if (pr.some(r => ["Number","Integer","Float"].includes(r))) {
      o[p.n] = 0;
    } else if (pr.includes("Boolean")) {
      o[p.n] = true;
    } else if (tr.length > 0) {
      o[p.n] = { "@type": tr[0], name: `Example ${tr[0]}` };
    } else {
      o[p.n] = "...";
    }
  }
  return o;
}

/**
 * Compute stats about the loaded schema.
 */
export function getStats(schema) {
  const types = Object.keys(schema).length;
  const props = new Set();
  for (const t of Object.values(schema)) {
    for (const p of (t.own || [])) {
      props.add(p.n);
    }
  }
  let maxDepth = 0;
  for (const t of Object.keys(schema)) {
    maxDepth = Math.max(maxDepth, getDepth(schema, t));
  }
  return { types, properties: props.size, maxDepth };
}
