(async () => {
  const r = await fetch("https://www.bestbuy.com/robots.txt", { headers: { "User-Agent": "BrickCompareBot/1.0 (+https://brickcompare.app/about; price comparison)" } });
  const lines = (await r.text()).split(/\r?\n/);
  let mine = false;
  const path = "/site/searchpage.jsp?st=lego";
  lines.forEach((raw, i) => {
    const line = raw.replace(/#.*/, "").trim();
    const m = /^(user-agent|disallow|allow)\s*:\s*(.*)$/i.exec(line);
    if (!m) return;
    if (m[1].toLowerCase() === "user-agent") { mine = m[2] === "*" || /brickcompare/i.test(m[2]); if (mine) console.log("group *", i); return; }
    const re = new RegExp("^" + m[2].replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (mine && m[2] && re.test(path)) console.log("MATCH", i, line);
    if (mine && /search/i.test(m[2])) console.log("search rule", i, line);
  });
})();
