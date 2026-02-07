/**
 * Fetches and parses Schema.org vocabulary from the official JSON-LD.
 * Converts the RDF-style data into our internal format.
 */

const JSONLD_URL = "https://schema.org/version/latest/schemaorg-current-https.jsonld";

/**
 * Fetch the full schema.org vocabulary and convert to our internal format.
 * @param {Object} curatedOverlay - Curated data with Japanese translations to merge
 * @returns {Promise<Object>} Schema data in { TypeName: { parent, desc, own: [...] } } format
 */
export async function fetchSchemaOrg(curatedOverlay = {}) {
  const resp = await fetch(JSONLD_URL);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();

  const graph = data["@graph"] || [];

  // Separate classes and properties
  const classes = new Map();
  const properties = [];

  const PRIMITIVES = new Set([
    "Text", "URL", "Number", "Integer", "Float", "Boolean", "Date",
    "DateTime", "Time", "Duration", "CssSelectorType", "XPathType",
    "PronounceableText",
  ]);

  for (const node of graph) {
    const types = asArray(node["@type"]);
    const id = stripPrefix(node["@id"]);
    if (!id || id.includes(":") || id.includes("/")) continue;

    if (types.includes("rdfs:Class")) {
      // Skip DataType and its subtypes, enumerations values
      if (types.includes("schema:DataType")) continue;
      if (PRIMITIVES.has(id)) continue;

      const parents = asArray(node["rdfs:subClassOf"]).map(p => stripPrefix(typeof p === 'string' ? p : p["@id"])).filter(p => p && !p.includes(":") && !p.includes("/"));

      // Pick the first parent (simplified single-inheritance for the graph)
      const parent = parents[0] || null;
      const desc = extractLabel(node["rdfs:comment"]) || "";

      // Check if superseded
      const superseded = node["schema:supersededBy"];
      if (superseded) continue;

      // Check for pending/attic status
      const partOf = node["schema:isPartOf"];
      const partOfUrl = partOf ? (typeof partOf === 'string' ? partOf : partOf["@id"]) : "";
      if (partOfUrl && (partOfUrl.includes("attic") || partOfUrl.includes("meta"))) continue;

      classes.set(id, {
        parent: parent === "DataType" ? null : parent,
        desc: desc.slice(0, 200),
        own: [],
        allParents: parents,
        isPending: partOfUrl ? partOfUrl.includes("pending") : false,
      });
    }

    if (types.includes("rdf:Property")) {
      const superseded = node["schema:supersededBy"];
      if (superseded) continue;

      const domains = asArray(node["schema:domainIncludes"]).map(d => stripPrefix(typeof d === 'string' ? d : d["@id"]));
      const ranges = asArray(node["schema:rangeIncludes"]).map(r => stripPrefix(typeof r === 'string' ? r : r["@id"]));
      const label = extractLabel(node["rdfs:label"]) || id;
      const desc = extractLabel(node["rdfs:comment"]) || "";

      properties.push({ name: id, label, desc, domains, ranges });
    }
  }

  // Assign properties to their domain classes (own properties only)
  for (const prop of properties) {
    for (const domain of prop.domains) {
      const cls = classes.get(domain);
      if (cls) {
        cls.own.push({
          n: prop.name,
          r: prop.ranges.filter(r => r && !r.includes(":")),
          desc: prop.desc.slice(0, 150),
        });
      }
    }
  }

  // Sort properties alphabetically within each class
  for (const cls of classes.values()) {
    cls.own.sort((a, b) => a.n.localeCompare(b.n));
  }

  // Convert to our format and merge with curated data
  const result = {};
  for (const [name, cls] of classes) {
    // Skip if parent doesn't exist and isn't Thing (orphan types)
    if (cls.parent && !classes.has(cls.parent) && name !== "Thing") continue;

    const curated = curatedOverlay[name];
    result[name] = {
      parent: name === "Thing" ? null : cls.parent,
      desc: cls.desc,
      ja: curated?.ja || "",
      own: cls.own.map(p => {
        // Try to find Japanese translation from curated data
        const cp = curated?.own?.find(o => o.n === p.n);
        return {
          n: p.n,
          r: p.r,
          ja: cp?.ja || "",
          desc: p.desc,
        };
      }),
      isPending: cls.isPending,
    };
  }

  return result;
}

function asArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

function stripPrefix(uri) {
  if (!uri) return "";
  return uri
    .replace("https://schema.org/", "")
    .replace("http://schema.org/", "")
    .replace("schema:", "");
}

function extractLabel(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (val["@value"]) return val["@value"];
  if (val["en"]) return val["en"];
  return String(val);
}
