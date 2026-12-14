/* Builds the group report as a native .docx (WordprocessingML + stored zip). No dependencies.
   buildDocx(group) -> Uint8Array. Content mirrors sheet.html. */
const DOCX = (() => {
  const X = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const W = 10206;                 // A4 text width in twips (15 mm margins)
  const mm = (v) => Math.round(v * 56.7);
  const RED = "C8102E", GREY = "4A505C", LIGHT = "E9EBEF", BAND = "F4F5F7";

  function run(t, o = {}) {
    const pr = (o.b ? "<w:b/>" : "") + (o.i ? "<w:i/>" : "") + (o.color ? `<w:color w:val="${o.color}"/>` : "") +
      (o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : "") +
      (o.mono ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' : "") + (o.caps ? "<w:caps/>" : "");
    return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ""}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  }
  const link = (url, sz = 0, text = url) => `<w:hyperlink r:id="rIdCalc" w:history="1"><w:r><w:rPr><w:color w:val="1F5FBF"/><w:u w:val="single"/>${sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : ""}</w:rPr><w:t xml:space="preserve">${X(text)}</w:t></w:r></w:hyperlink>`;
  // **bold** and {CALC} (calculator hyperlink) markup, shared with data.js
  const rich = (s) => ({ xml: s.split(/(\*\*.+?\*\*|\{CALC\})/).filter(Boolean)
    .map((p) => (p === "{CALC}" ? link(CALC_URL) : p.startsWith("**") ? run(p.slice(2, -2), { b: true }) : run(p))).join("") });
  const runs = (r) => (typeof r === "string" ? run(r) : r.xml ? r.xml : r.map((x) => (typeof x === "string" ? run(x) : x.xml ? x.xml : run(x[0], x[1]))).join(""));
  function para(r, o = {}) {
    const pr = `<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 80}"/>` +
      (o.indent ? '<w:ind w:left="340" w:hanging="340"/>' : "") +
      (o.rule ? '<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="3" w:color="16181D"/></w:pBdr>' : "") +
      (o.center ? '<w:jc w:val="center"/>' : "") + (o.keep ? "<w:keepNext/>" : "");
    return `<w:p><w:pPr>${pr}</w:pPr>${runs(r)}</w:p>`;
  }
  const PAGE = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const kick = (t) => para([[t, { b: true, color: RED, sz: 16, caps: true }]], { after: 20 });
  const h1 = (r) => para(r.map ? r : [[r, { b: true, sz: 36 }]], { rule: true, after: 140 });
  const h2 = (t) => para([[t, { b: true, sz: 22, caps: true }]], { before: 200, after: 60, keep: true });
  const h3 = (t) => para([[t, { b: true, sz: 21 }]], { before: 120, after: 40, keep: true });
  const small = (t) => para([[t, { color: GREY, sz: 17 }]], { after: 60 });
  const bullets = (items) => items.map((t) => para([["•\t"], ...(typeof t === "string" ? [t] : Array.isArray(t) ? t : [t])], { indent: true, after: 30 })).join("");
  const numbered = (items) => items.map((t, i) => para([[`${i + 1}.\t`], ...(typeof t === "string" ? [t] : Array.isArray(t) ? t : [t])], { indent: true, after: 30 })).join("");

  // cell: string | {t, fill, span, center, vcenter, b, color, sz, mono}
  function table(cols, rows, o = {}) {
    const b = o.plain ? "none" : "single";
    const borders = ["top", "left", "bottom", "right", "insideH", "insideV"].map((s) => `<w:${s} w:val="${b}" w:sz="4" w:space="0" w:color="9AA0AB"/>`).join("");
    const body = rows.map((row) => {
      const cells = row.cells || row;
      let ci = 0;
      const tcs = cells.map((c) => {
        c = typeof c === "string" ? { t: c } : c;
        const span = c.span || 1;
        const w = cols.slice(ci, ci + span).reduce((a, x) => a + x, 0);
        ci += span;
        const tcPr = `<w:tcW w:w="${w}" w:type="dxa"/>` + (span > 1 ? `<w:gridSpan w:val="${span}"/>` : "") +
          (c.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.fill}"/>` : "") + (c.vcenter ? '<w:vAlign w:val="center"/>' : "");
        const ro = { b: c.b, color: c.color, sz: c.sz, mono: c.mono };
        const content = c.xml || (Array.isArray(c.t) ? para(c.t, { after: 0, center: c.center }) : para([[c.t ?? "", ro]], { after: 0, center: c.center }));
        return `<w:tc><w:tcPr>${tcPr}</w:tcPr>${content}</w:tc>`;
      }).join("");
      const h = row.h ? `<w:trPr><w:cantSplit/><w:trHeight w:val="${row.h}" w:hRule="atLeast"/></w:trPr>` : "<w:trPr><w:cantSplit/></w:trPr>";
      return `<w:tr>${h}${tcs}</w:tr>`;
    }).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>${borders}</w:tblBorders>` +
      `<w:tblCellMar><w:top w:w="${o.plain ? 20 : 50}" w:type="dxa"/><w:left w:w="${o.plain ? 0 : 100}" w:type="dxa"/><w:bottom w:w="${o.plain ? 20 : 50}" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
      `<w:tblGrid>${cols.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${body}</w:tbl>` + para("", { after: 60 });
  }
  const th = (t) => ({ t, fill: LIGHT, b: true, sz: 18 });
  const k = (t) => ({ t, b: true, color: GREY });

  /* ---------------- content ---------------- */
  function documentXml(g) {
    const title = (prefix) => h1([[`G${g.n}  `, { b: true, sz: 36, color: RED }], [g.name, { b: true, sz: 36 }]]);
    const foot = (t) => para([[`Patch or Panic? · Group ${g.n} · ${t}`, { color: "6B717D", sz: 16 }]], { before: 120 });
    const out = [];

    // Page 1 — fact sheet
    out.push(kick("Patch or Panic? · Group fact sheet"), title(),
      table([mm(36), W - mm(36)], [
        [k("Business function"), g.fn], [k("Important assets"), g.assets],
        [k("Technology stack"), { t: g.stack.join(" · "), mono: true, sz: 18 }],
        [k("Deployment"), g.deploy], [k("Business context"), g.context],
      ], { plain: true }));
    if (g.inventory) out.push(table([W], [[{ t: [["Additional inventory information. ", { b: true }], g.inventory], fill: "F8F3F3" }]]));
    out.push(h2("Starting vulnerabilities (2)"),
      table([mm(20), W - mm(20)], [[th("ID"), th("Vulnerability")],
        ...g.vulns.map(([id, t, d]) => [{ t: id, b: true, mono: true }, { xml: para([[t, { b: true }]], { after: 20 }) + para(d, { after: 0 }) }])]),
      h2("General assumptions"), bullets(ASSUMPTIONS),
      h2("Patch tokens"), table([mm(40), W - mm(40)], TOKENS.map(([, n, m]) => [{ t: n, b: true }, m])),
      h2("After every breaking news"), numbered(QUESTIONS.map(([s, q]) => [[s + ": ", { b: true }], q])),
      para([["Calculator: ", { b: true }], { xml: link(CALC_URL) }], { before: 120 }),
      foot("Fact sheet"), PAGE);

    // Page 2 — how to score
    out.push(kick("Group report · how to score"), h1("Scoring rules"),
      para([["Calculator: ", { b: true }], { xml: link(CALC_URL) }], { after: 120 }),
      h3("Two scores per vulnerability"),
      table([mm(30), W - mm(30)], SCORE_TERMS.map(([t, d]) => [{ t, b: true, mono: true }, d])),
      h3("Rules"), numbered(SCORING_RULES.map(rich)),
      foot("Scoring rules"), PAGE);

    // Page 3 — team, advisory log, token plan
    const fill = mm(7);
    out.push(kick("Group report · one report per group"), title(),
      table([mm(36), W - mm(36)], [{ cells: [k("Group name"), ""], h: fill }]),
      h3("Members"),
      table([mm(12), W - mm(62), mm(50)], [[th("No"), th("Full name"), th("NIM")], ...[1, 2, 3, 4, 5, 6].map((i) => ({ cells: [String(i), "", ""], h: fill }))]),
      h2("1. Advisory log"),
      small("For each announcement: Yes or No, plus the technical reason (component, version, operating system, configuration, deployment)."),
      table([mm(16), mm(22), W - mm(38)], [[th("News"), th("Affected?"), th("Technical reason")], ...Array.from({ length: NEWS_COUNT }, (_, i) => ({ cells: [{ t: "#" + (i + 1), b: true }, "Yes / No", ""], h: mm(10) }))]),
      h2("2. Token plan"), small("Write the vulnerability ID under each token at every stage."),
      table([mm(36), ...Array(3).fill(Math.floor((W - mm(36)) / 3))], [[th("Stage"), th("Emergency (today)"), th("Urgent (24 h)"), th("Scheduled (7 days)")],
        ...["Initial assessment", "After News #1", "After News #2", "After News #3", "After News #4", "Final plan"].map((s) => ({ cells: [s, "", "", ""], h: fill }))]),
      foot("Group report"), PAGE);

    // Vulnerability pages
    const METRICS = [
      ["Base", [["AV", "Attack Vector"], ["AC", "Attack Complexity"], ["AT", "Attack Requirements"], ["PR", "Privileges Required"], ["UI", "User Interaction"], ["VC", "Vulnerable System Confidentiality"], ["VI", "Vulnerable System Integrity"], ["VA", "Vulnerable System Availability"], ["SC", "Subsequent System Confidentiality"], ["SI", "Subsequent System Integrity"], ["SA", "Subsequent System Availability"]]],
      ["Threat", [["E", "Exploit Maturity"]]],
      ["Environmental", [["CR", "Confidentiality Requirement"], ["IR", "Integrity Requirement"], ["AR", "Availability Requirement"]]],
    ];
    const vuln = (heading, id, desc, cve) => {
      const k4 = [mm(36), mm(38), mm(22), W - mm(96)];
      out.push(kick(`3. Vulnerability assessment · Group ${g.n}`), h1(heading),
        table(k4, [[k("ID"), { t: id, mono: true }, k("CVE"), cve], [k("Description"), { xml: desc, span: 3 }]]),
        table([mm(66), mm(24), W - mm(90)], [[th("Metric"), th("Value"), th("Reason (one line)")],
          ...METRICS.flatMap(([grp, ms]) => [[{ t: grp, span: 3, fill: BAND, b: true, sz: 17, color: GREY }],
            ...ms.map(([a, n]) => [{ t: [[a + " ", { b: true, mono: true }], n] }, "", ""])])]),
        table(k4, [[k("CVSS-B (Base)"), "", k("CVSS-BTE"), ""],
          { cells: [k("Vector string (BTE)"), { t: "", span: 3 }], h: fill },
          { cells: [k("Remediation"), { t: "", span: 3 }], h: mm(16) },
          { cells: [k("Temporary mitigation"), { t: "", span: 3 }], h: fill }]),
        foot(heading), PAGE,
        kick(`3. Vulnerability assessment · Group ${g.n}`), h1(heading + " · Screenshots"),
        para([["Full-width screenshots of ", { color: GREY, sz: 17 }], { xml: link(CALC_URL, 17) }, [". Each must show the vector string and the \"CVSS v4.0 Score\" line at the top of the page.", { color: GREY, sz: 17 }]], { after: 60 }),
        table([W], [[th("Screenshot 1 · Base metrics only → CVSS-B")], { cells: [{ t: "Paste screenshot here", center: true, vcenter: true, color: "8A909C" }], h: mm(100) }]),
        table([W], [[th("Screenshot 2 · Base + E, CR, IR, AR → CVSS-BTE")], { cells: [{ t: "Paste screenshot here", center: true, vcenter: true, color: "8A909C" }], h: mm(100) }]),
        foot(heading + " · Screenshots"), PAGE);
    };
    g.vulns.forEach(([id, t, d]) => vuln(`${id} · ${t}`, id, para(d, { after: 0 }), "—"));
    ["A", "B"].forEach((x, i) => vuln(`Added vulnerability ${x}`, `G${g.n}-V${3 + i}`,
      para([["Fill in only if a breaking news announcement applies to your application. Otherwise write “Not used”. From News #____:", { color: GREY, sz: 17 }]], { after: 0 }) + para("", { after: 0 }), ""));

    // Final page
    out.push(kick(`Group report · Group ${g.n}`), h1("4. Final remediation plan"),
      small("Rank every applicable vulnerability from highest to lowest remediation priority. Exactly one Emergency and one Urgent; all others Scheduled."),
      table([mm(13), mm(21), W - mm(98), mm(18), mm(20), mm(26)], [[th("Rank"), th("ID"), th("Vulnerability"), th("CVSS-B"), th("CVSS-BTE"), th("Token")],
        ...[1, 2, 3, 4].map(() => ({ cells: ["", "", "", "", "", ""], h: fill }))]),
      h3("Justification"),
      small("Explain the order using: technical severity, active exploitation, operational deadlines, affected assets, and available temporary controls."),
      table([W], [{ cells: [""], h: mm(55) }]),
      h2("5. Reflection"),
      small("Which announcements changed your plan, and why? If your final order equals your initial order, explain why it stayed correct."),
      table([W], [{ cells: [""], h: mm(55) }]),
      foot("Final plan"));

    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' + out.join("") +
      `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${mm(14)}" w:right="${mm(15)}" w:bottom="${mm(14)}" w:left="${mm(15)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  }

  const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="16181D"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';
  const FILES = (doc) => [
    ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdCalc" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="' + CALC_URL + '" TargetMode="External"/></Relationships>'],
    ["word/document.xml", doc],
    ["word/styles.xml", STYLES],
  ];

  /* ---------------- minimal zip (stored, no compression) ---------------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    for (const [name, text] of files) {
      const n = enc.encode(name), d = enc.encode(text), crc = crc32(d);
      const lh = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, crc, 4], [18, d.length, 4], [22, d.length, 4], [26, n.length, 2], [28, 0, 2]]
        .forEach(([o, v, s]) => (s === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true)));
      const ch = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, crc, 4], [20, d.length, 4], [24, d.length, 4], [28, n.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]]
        .forEach(([o, v, s]) => (s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true)));
      parts.push(new Uint8Array(lh.buffer), n, d);
      central.push(new Uint8Array(ch.buffer), n);
      off += 30 + n.length + d.length;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cdSize, 4], [16, off, 4], [20, 0, 2]]
      .forEach(([o, v, s]) => (s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true)));
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const outArr = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
    let p = 0; for (const a of all) { outArr.set(a, p); p += a.length; }
    return outArr;
  }

  return {
    build: (g) => zip(FILES(documentXml(g))),
    base64(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); },
  };
})();
