import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import * as d3 from "d3";
import { CURATED } from "./schema-data.js";
import { fetchSchemaOrg } from "./schema-fetcher.js";
import { getDepth, getChain, getChildren, col, buildGraph, genJsonLd, getStats } from "./graph-utils.js";

export default function App() {
  const svgRef = useRef(null);
  const [schema, setSchema] = useState(CURATED);
  const [focus, setFocus] = useState("Thing");
  const [selected, setSelected] = useState("Thing");
  const [search, setSearch] = useState("");
  const [showJL, setShowJL] = useState(false);
  const [showExp, setShowExp] = useState(false);
  const [lang, setLang] = useState("ja");
  const [copied, setCopied] = useState(false);
  const [dims, setDims] = useState({ w: 900, h: 600 });
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [dataSource, setDataSource] = useState("curated");

  const ja = lang === "ja";
  const stats = useMemo(() => getStats(schema), [schema]);

  const go = useCallback(t => {
    if (schema[t]) { setFocus(t); setSelected(t); setShowJL(false); }
  }, [schema]);

  // Window resize
  useEffect(() => {
    const u = () => setDims({ w: window.innerWidth, h: window.innerHeight });
    u(); window.addEventListener("resize", u);
    return () => window.removeEventListener("resize", u);
  }, []);

  // Search results
  const res = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return Object.keys(schema).filter(t => {
      const s = schema[t];
      return t.toLowerCase().includes(q)
        || (s.ja && s.ja.includes(search))
        || (s.desc && s.desc.toLowerCase().includes(q));
    }).sort((a, b) => {
      // Exact prefix match first
      const ai = a.toLowerCase().indexOf(q);
      const bi = b.toLowerCase().indexOf(q);
      return ai - bi;
    }).slice(0, 30);
  }, [search, schema]);

  // Load full schema.org
  const loadFull = useCallback(async () => {
    setLoading(true); setLoadError(null);
    try {
      const full = await fetchSchemaOrg(CURATED);
      setSchema(full);
      setDataSource("full");
    } catch (e) {
      setLoadError(e.message);
    }
    setLoading(false);
  }, []);

  // === D3 Force Graph ===
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const { w, h } = dims;
    const { nodes, links } = buildGraph(schema, focus, showExp);

    const g = svg.append("g");
    const zm = d3.zoom().scaleExtent([0.15, 5]).on("zoom", e => g.attr("transform", e.transform));
    svg.call(zm);

    // Defs
    const defs = svg.append("defs");
    defs.append("marker").attr("id","arr").attr("viewBox","0 -5 10 10").attr("refX",22).attr("refY",0)
      .attr("markerWidth",5).attr("markerHeight",5).attr("orient","auto")
      .append("path").attr("d","M0,-4L10,0L0,4").attr("fill","#2a2a40");
    defs.append("marker").attr("id","arr-exp").attr("viewBox","0 -5 10 10").attr("refX",22).attr("refY",0)
      .attr("markerWidth",5).attr("markerHeight",5).attr("orient","auto")
      .append("path").attr("d","M0,-4L10,0L0,4").attr("fill", col(schema, focus) + "60");

    // Links
    const link = g.append("g").selectAll("line").data(links).join("line")
      .attr("stroke", d => d.type === "exp" ? col(schema, focus) + "40" : "#1e1e35")
      .attr("stroke-width", d => d.type === "exp" ? 1 : 1.5)
      .attr("stroke-dasharray", d => d.type === "exp" ? "4,3" : "none")
      .attr("marker-end", d => d.type === "exp" ? "url(#arr-exp)" : "url(#arr)");

    // Expected type labels
    if (showExp) {
      g.append("g").selectAll("text").data(links.filter(l => l.type === "exp")).join("text")
        .attr("class", "el").attr("text-anchor", "middle")
        .attr("fill", col(schema, focus) + "70").attr("font-size", 7)
        .attr("font-family", "monospace").text(d => `.${d.prop}`);
    }

    // Nodes
    const node = g.append("g").selectAll("g").data(nodes).join("g").attr("cursor", "pointer");

    // Simulation
    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links.filter(l => l.type === "inh")).id(d => d.id).distance(110))
      .force("charge", d3.forceManyBody().strength(d => d.isF ? -500 : -180))
      .force("center", d3.forceCenter(w / 2, h / 2))
      .force("collision", d3.forceCollide().radius(d => d.isF ? 55 : 32 + Math.min(d.pc, 10)));

    if (showExp) {
      const el = links.filter(l => l.type === "exp");
      if (el.length) sim.force("el", d3.forceLink(el).id(d => d.id).distance(180).strength(0.1));
    }

    // Drag
    const drag = d3.drag()
      .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; });
    node.call(drag);

    // Node circles
    node.append("circle")
      .attr("r", d => d.isF ? 38 : d.isA ? 28 : 20 + Math.min(d.pc, 10))
      .attr("fill", d => d.isF ? col(schema, d.id) + "20" : d.isA ? col(schema, d.id) + "12" : col(schema, d.id) + "0c")
      .attr("stroke", d => col(schema, d.id))
      .attr("stroke-width", d => d.isF ? 2.5 : d.isPending ? 1 : 1)
      .attr("stroke-dasharray", d => d.isPending ? "3,2" : "none")
      .attr("opacity", d => d.isF ? 1 : 0.85);

    // Glow on focus
    node.filter(d => d.isF).select("circle")
      .style("filter", `drop-shadow(0 0 10px ${col(schema, focus)}80)`);

    // Property count badge
    node.filter(d => d.pc > 0).append("circle")
      .attr("cx", d => d.isF ? 30 : 16 + Math.min(d.pc, 8))
      .attr("cy", d => -(d.isF ? 28 : 14 + Math.min(d.pc, 8)))
      .attr("r", 9).attr("fill", "#0e0e1e")
      .attr("stroke", d => col(schema, d.id)).attr("stroke-width", 1);

    node.filter(d => d.pc > 0).append("text")
      .attr("x", d => d.isF ? 30 : 16 + Math.min(d.pc, 8))
      .attr("y", d => -(d.isF ? 28 : 14 + Math.min(d.pc, 8)))
      .attr("text-anchor", "middle").attr("dominant-baseline", "central")
      .attr("fill", d => col(schema, d.id)).attr("font-size", 8)
      .attr("font-weight", 600).attr("font-family", "monospace").text(d => d.pc);

    // Node labels
    node.append("text")
      .attr("text-anchor", "middle").attr("dominant-baseline", "central")
      .attr("fill", d => d.isF ? "#fff" : col(schema, d.id))
      .attr("font-size", d => d.isF ? 13 : d.isA ? 10.5 : 9.5)
      .attr("font-weight", d => d.isF ? 700 : 500)
      .attr("font-family", "'SF Pro','Helvetica Neue',system-ui,sans-serif")
      .text(d => d.id);

    // Focus description
    node.filter(d => d.isF).append("text")
      .attr("text-anchor", "middle").attr("y", 52).attr("fill", "#555")
      .attr("font-size", 10).attr("font-family", "system-ui")
      .text(d => ja ? schema[d.id]?.ja || schema[d.id]?.desc : schema[d.id]?.desc);

    // Interactions
    node.on("click", (e, d) => { e.stopPropagation(); setSelected(d.id); });
    node.on("dblclick", (e, d) => { e.stopPropagation(); go(d.id); });
    svg.on("click", () => setSelected(null));

    // Tick
    sim.on("tick", () => {
      link.attr("x1", d => d.source.x).attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x).attr("y2", d => d.target.y);
      g.selectAll(".el")
        .attr("x", d => (d.source.x + d.target.x) / 2)
        .attr("y", d => (d.source.y + d.target.y) / 2 - 5);
      node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    // Auto-center on focus node
    setTimeout(() => {
      const fn = nodes.find(n => n.isF);
      if (fn) svg.transition().duration(400).call(
        zm.transform, d3.zoomIdentity.translate(w / 2 - fn.x, h / 2 - fn.y)
      );
    }, 700);

    return () => sim.stop();
  }, [focus, dims, showExp, ja, go, schema]);

  // Derived state
  const sel = selected && schema[selected];
  const chain = selected ? getChain(schema, selected) : [];
  const ch = selected ? getChildren(schema, selected) : [];
  const sc = selected ? col(schema, selected) : "#888";
  const expI = useMemo(() => sel
    ? (sel.own || []).map(p => ({ prop: p.n, types: (p.r || []).filter(r => schema[r]) })).filter(e => e.types.length > 0)
    : [], [sel, schema]);
  const jl = useMemo(() => showJL && selected ? genJsonLd(schema, selected) : null, [showJL, selected, schema]);
  const cp = () => {
    if (jl) { navigator.clipboard.writeText(JSON.stringify(jl, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1500); }
  };

  const nav = ["Thing","CreativeWork","Organization","Person","Place","Product","Event","Action","Intangible"];

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a16", overflow: "hidden", position: "relative", fontFamily: "system-ui,-apple-system,sans-serif" }}>
      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
        @keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }
        @keyframes spin { to { transform:rotate(360deg) } }
        .pi { padding:3px 8px; border-radius:3px; transition:background 0.1s; cursor:default }
        .pi:hover { background:rgba(255,255,255,0.05) }
        .tg { cursor:pointer; transition:all 0.12s; display:inline-flex; align-items:center; gap:3px }
        .tg:hover { filter:brightness(1.3) }
        .nb { cursor:pointer; padding:4px 10px; border-radius:5px; border:1px solid #1e1e35; background:#0e0e1e; color:#888; font-size:10px; transition:all 0.15s; font-family:inherit; white-space:nowrap }
        .nb:hover { background:#16162a; color:#ccc }
        .sr { padding:4px 10px; cursor:pointer; border-radius:4px; transition:background 0.1s; font-size:11px; display:flex; align-items:center; gap:6px }
        .sr:hover { background:rgba(255,255,255,0.06) }
        .pn::-webkit-scrollbar { width:4px }
        .pn::-webkit-scrollbar-thumb { background:#1e1e35; border-radius:2px }
        .sh { font-size:9.5px; font-weight:600; letter-spacing:0.5px; text-transform:uppercase; margin-bottom:6px; display:flex; align-items:center; gap:6px }
      `}</style>

      {/* ─── Top Bar ─── */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 20, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(180deg,#0a0a16f0,#0a0a1600)", pointerEvents: "none" }}>
        <div style={{ pointerEvents: "auto", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#e94560", boxShadow: "0 0 8px #e94560aa", animation: "pulse 2.5s infinite" }} />
          <span style={{ fontWeight: 700, fontSize: 14, color: "#fff", letterSpacing: "-0.3px" }}>schema.org</span>
          <span style={{ fontSize: 9, color: "#333" }}>Type Graph</span>
          <span style={{ fontSize: 8, color: "#333", padding: "1px 5px", border: "1px solid #1a1a2e", borderRadius: 3 }}>
            {stats.types} {ja ? "型" : "types"}
          </span>
          {dataSource === "curated" && (
            <button className="nb" onClick={loadFull} disabled={loading} style={{ fontSize: 8, color: loading ? "#555" : "#0fbf8f", borderColor: "#0fbf8f33" }}>
              {loading ? (<><span style={{ display: "inline-block", width: 8, height: 8, border: "1.5px solid #0fbf8f44", borderTopColor: "#0fbf8f", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> {ja ? "取得中…" : "Loading…"}</>) : (ja ? "📡 全型を読み込む" : "📡 Load all types")}
            </button>
          )}
          {dataSource === "full" && (
            <span style={{ fontSize: 8, color: "#0fbf8f", padding: "1px 5px", border: "1px solid #0fbf8f33", borderRadius: 3 }}>
              ✓ {ja ? "全データ読み込み済み" : "Full vocabulary loaded"}
            </span>
          )}
          {loadError && <span style={{ fontSize: 8, color: "#e94560" }}>⚠ {loadError}</span>}
        </div>

        {/* Search */}
        <div style={{ pointerEvents: "auto", position: "relative", flexShrink: 0 }}>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder={ja ? "型を検索…" : "Search types…"}
            style={{ width: 180, padding: "4px 10px", borderRadius: 5, border: "1px solid #1e1e35", background: "#0e0e1e", color: "#ccc", fontSize: 11, outline: "none", fontFamily: "inherit" }} />
          {res.length > 0 && search && (
            <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, width: 280, maxHeight: 320, overflowY: "auto", background: "#0e0e20f0", backdropFilter: "blur(12px)", border: "1px solid #1e1e35", borderRadius: 8, padding: 4, zIndex: 100 }}>
              {res.map(t => (
                <div key={t} className="sr" onClick={() => { go(t); setSearch(""); }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: col(schema, t), flexShrink: 0 }} />
                  <span style={{ color: col(schema, t), fontWeight: 500 }}>{t}</span>
                  <span style={{ color: "#333", fontSize: 9, marginLeft: "auto" }}>
                    {ja ? schema[t]?.ja || "" : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick nav */}
        <div style={{ pointerEvents: "auto", display: "flex", gap: 3, flexWrap: "wrap", marginLeft: "auto" }}>
          {nav.filter(t => schema[t]).map(t => (
            <button key={t} className="nb" onClick={() => go(t)}
              style={{ borderColor: focus === t ? col(schema, t) : "#1e1e35", color: focus === t ? col(schema, t) : "#555", fontWeight: focus === t ? 600 : 400 }}>
              {t}
            </button>
          ))}
        </div>

        {/* Toggles */}
        <div style={{ pointerEvents: "auto", display: "flex", gap: 4, flexShrink: 0 }}>
          <button className="nb" onClick={() => setShowExp(!showExp)}
            style={{ borderColor: showExp ? "#7b68ee" : "#1e1e35", color: showExp ? "#7b68ee" : "#555", fontSize: 9 }}>
            {showExp ? "◆" : "◇"} {ja ? "参照型エッジ" : "Expected types"}
          </button>
          <button className="nb" onClick={() => setLang(lang === "ja" ? "en" : "ja")} style={{ fontSize: 10 }}>
            {ja ? "EN" : "日本語"}
          </button>
        </div>
      </div>

      {/* ─── Bottom hints ─── */}
      <div style={{ position: "absolute", bottom: 10, left: 14, zIndex: 20, fontSize: 9, color: "#282838", display: "flex", gap: 14, pointerEvents: "none" }}>
        <span>{ja ? "クリック: プロパティ表示" : "Click: Props"}</span>
        <span>{ja ? "ダブルクリック: フォーカス" : "Dbl-click: Focus"}</span>
        <span>{ja ? "ドラッグ: 移動" : "Drag"}</span>
        <span>{ja ? "スクロール: ズーム" : "Scroll: Zoom"}</span>
      </div>

      {/* ─── SVG Canvas ─── */}
      <svg ref={svgRef} width={dims.w} height={dims.h} style={{ position: "absolute", top: 0, left: 0 }} />

      {/* ─── Right Panel ─── */}
      {selected && sel && (
        <div className="pn" style={{ position: "absolute", top: 44, right: 10, zIndex: 30, width: 340, maxHeight: dims.h - 60, overflowY: "auto", background: "#0c0c1cee", backdropFilter: "blur(14px)", border: `1px solid ${sc}25`, borderRadius: 10, animation: "fadeIn 0.2s ease", boxShadow: `0 4px 30px rgba(0,0,0,0.5), 0 0 20px ${sc}08` }}>

          {/* Header */}
          <div style={{ padding: "12px 14px 8px", borderBottom: `1px solid ${sc}15`, background: `linear-gradient(135deg,${sc}08,transparent)` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: sc, letterSpacing: "-0.5px" }}>{selected}</span>
              <span style={{ fontSize: 8, color: sc, opacity: 0.6, background: `${sc}15`, padding: "1px 5px", borderRadius: 3 }}>
                {ja ? "深度" : "depth"} {getDepth(schema, selected)}
              </span>
              {sel.isPending && (
                <span style={{ fontSize: 8, color: "#e9a025", background: "#e9a02515", padding: "1px 5px", borderRadius: 3 }}>
                  {ja ? "保留中" : "pending"}
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 3, lineHeight: 1.4 }}>
              {ja ? (sel.ja || sel.desc) : sel.desc}
            </div>

            {/* Breadcrumb */}
            {chain.length > 1 && (
              <div style={{ display: "flex", gap: 3, marginTop: 6, flexWrap: "wrap", alignItems: "center" }}>
                {chain.map((t, i) => (
                  <span key={t} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <span onClick={() => go(t)}
                      style={{ fontSize: 10, color: t === selected ? col(schema, t) : "#444", fontWeight: t === selected ? 600 : 400, cursor: "pointer" }}
                      onMouseEnter={e => e.target.style.textDecoration = "underline"}
                      onMouseLeave={e => e.target.style.textDecoration = "none"}>
                      {t}
                    </span>
                    {i < chain.length - 1 && <span style={{ fontSize: 7, color: "#1e1e35" }}>▸</span>}
                  </span>
                ))}
              </div>
            )}

            {/* Schema.org link */}
            <a href={`https://schema.org/${selected}`} target="_blank" rel="noopener"
              style={{ fontSize: 9, color: "#333", marginTop: 4, display: "inline-block", textDecoration: "none" }}
              onMouseEnter={e => e.target.style.color = "#888"} onMouseLeave={e => e.target.style.color = "#333"}>
              schema.org/{selected} ↗
            </a>
          </div>

          {/* Own Properties */}
          <div style={{ padding: "10px 14px 6px" }}>
            <div className="sh" style={{ color: sc }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc }} />
              {ja ? "拡張された属性" : "Own Properties"} <span style={{ color: "#333", fontWeight: 400, textTransform: "none" }}>({sel.own.length})</span>
            </div>
            {sel.own.length === 0 ? (
              <div style={{ fontSize: 11, color: "#333", padding: "4px 8px", fontStyle: "italic" }}>
                {ja ? "新規追加の属性なし" : "No own properties"}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {sel.own.map(p => {
                  const tr = (p.r || []).filter(r => schema[r]);
                  return (
                    <div key={p.n} className="pi" style={{ fontSize: 11, color: "#b8b8c8", fontFamily: "'SF Mono','JetBrains Mono',monospace" }}>
                      <span style={{ color: sc, opacity: 0.4 }}>.</span>{p.n}
                      {p.ja && ja && <span style={{ fontSize: 9, color: "#444", marginLeft: 4 }}>{p.ja}</span>}
                      {tr.length > 0 && (
                        <span style={{ marginLeft: 6, fontSize: 9, color: "#444" }}>
                          → {tr.slice(0, 3).map((r, i) => (
                            <span key={r} className="tg" onClick={e => { e.stopPropagation(); go(r); }}
                              style={{ color: col(schema, r), fontSize: 9 }}>
                              {r}{i < Math.min(tr.length, 3) - 1 ? ", " : ""}
                            </span>
                          ))}
                          {tr.length > 3 && <span style={{ color: "#333" }}> +{tr.length - 3}</span>}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expected Types */}
          {expI.length > 0 && (
            <div style={{ padding: "6px 14px", borderTop: "1px solid #ffffff06" }}>
              <div className="sh" style={{ color: "#7b68ee" }}>
                <span style={{ fontSize: 10 }}>⬡</span> {ja ? "プロパティが参照する型" : "Expected Types"}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                {[...new Set(expI.flatMap(e => e.types))].map(t => (
                  <span key={t} className="tg" onClick={() => go(t)}
                    style={{ fontSize: 9, color: col(schema, t), background: `${col(schema, t)}10`, border: `1px solid ${col(schema, t)}25`, padding: "1px 7px", borderRadius: 4 }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Inherited Properties */}
          {chain.length > 1 && (
            <div style={{ padding: "6px 14px", borderTop: "1px solid #ffffff06" }}>
              <div className="sh" style={{ color: "#444" }}>
                ↑ {ja ? "継承された属性" : "Inherited"}{" "}
                <span style={{ fontWeight: 400, textTransform: "none" }}>
                  ({chain.slice(0, -1).reduce((s, t) => s + (schema[t]?.own?.length || 0), 0)})
                </span>
              </div>
              {chain.slice(0, -1).map(anc => {
                const ap = schema[anc]?.own || [];
                if (!ap.length) return null;
                return (
                  <div key={anc} style={{ marginBottom: 5 }}>
                    <span onClick={() => go(anc)}
                      style={{ fontSize: 10, color: col(schema, anc), fontWeight: 500, cursor: "pointer", paddingLeft: 6 }}
                      onMouseEnter={e => e.target.style.textDecoration = "underline"}
                      onMouseLeave={e => e.target.style.textDecoration = "none"}>
                      {anc} <span style={{ color: "#282838" }}>({ap.length})</span>
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", paddingLeft: 6 }}>
                      {ap.map(p => (
                        <span key={p.n} style={{ fontSize: 9.5, color: "#3a3a50", fontFamily: "monospace", padding: "1px 5px" }}>
                          .{p.n}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtypes */}
          {ch.length > 0 && (
            <div style={{ padding: "6px 14px 10px", borderTop: "1px solid #ffffff06" }}>
              <div className="sh" style={{ color: "#444" }}>▾ {ja ? "サブタイプ" : "Subtypes"} ({ch.length})</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                {ch.map(c => (
                  <span key={c} className="tg" onClick={() => go(c)}
                    style={{ fontSize: 9, color: col(schema, c), background: `${col(schema, c)}0c`, border: `1px solid ${col(schema, c)}22`, padding: "2px 7px", borderRadius: 4 }}>
                    {c}
                    {(schema[c]?.own?.length || 0) > 0 && <span style={{ opacity: 0.4 }}>+{schema[c].own.length}</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* JSON-LD Sample */}
          <div style={{ padding: "6px 14px 12px", borderTop: "1px solid #ffffff06" }}>
            <div className="sh" style={{ color: "#555", cursor: "pointer" }} onClick={() => setShowJL(!showJL)}>
              <span style={{ fontSize: 10, transition: "transform 0.15s", display: "inline-block", transform: showJL ? "rotate(90deg)" : "none" }}>▸</span>
              JSON-LD {ja ? "サンプル" : "Sample"}
            </div>
            {showJL && jl && (
              <div style={{ position: "relative" }}>
                <pre style={{ fontSize: 9.5, color: "#8888aa", fontFamily: "'SF Mono','JetBrains Mono',monospace", background: "#08081a", border: "1px solid #1a1a2e", borderRadius: 6, padding: 10, overflowX: "auto", lineHeight: 1.5, maxHeight: 250, overflowY: "auto" }}>
                  {JSON.stringify(jl, null, 2)}
                </pre>
                <button onClick={cp}
                  style={{ position: "absolute", top: 6, right: 6, padding: "2px 8px", borderRadius: 4, border: "1px solid #1e1e35", background: "#0e0e1e", color: copied ? "#0fbf8f" : "#555", fontSize: 9, cursor: "pointer" }}>
                  {copied ? (ja ? "コピー済み" : "Copied") : (ja ? "コピー" : "Copy")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
