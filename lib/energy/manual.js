// Copied from Energy Dashboard (lib/manual.js) by scripts/sync-energy.js. Do not edit here.
'use strict';

// The manual (homey-app/README.md, Markdown) as a web page, so the app can serve it itself at
// /handleiding. The GitHub repo is private, so a link there does not work for users. Only the
// Markdown this manual uses: headings, paragraphs, lists (one level of nesting), a table, a code
// block, **bold**, *italic*, `code` and [links](https://…); a relative link becomes plain text.

const escapeHtml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The manual writes &lt; for a literal <; read it as the character, then escape once
const unEntity = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function inline(source) {
  const codes = [];
  let text = unEntity(source).replace(/`([^`]+)`/g, (m, code) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  text = escapeHtml(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  return text.replace(/\u0000(\d+)\u0000/g, (m, n) => codes[Number(n)]);
}

const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function renderMarkdown(markdown) {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level} id="${slug(heading[2])}">${inline(heading[2])}</h${level}>`);
      i++;
      continue;
    }
    if (line.startsWith('```')) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push(`<pre>${escapeHtml(code.join('\n'))}</pre>`);
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(lines[i].replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim()));
      const [head, , ...body] = rows;
      out.push(`<div class="table"><table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${
        body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      for (; i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]); i++) {
        const m = /^(\s*)(?:[-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (m[1].length >= 2 && items.length) items[items.length - 1].sub.push(m[2]);
        else items.push({ text: m[2], sub: [] });
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map(it => `<li>${inline(it.text)}${it.sub.length ? `<ul>${it.sub.map(s => `<li>${inline(s)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</${tag}>`);
      continue;
    }
    // A paragraph runs to the next blank line or block
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\||\s*([-*]|\d+\.)\s)/.test(lines[i]); i++) para.push(lines[i]);
    if (!para.length) { para.push(line); i++; }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

const PAGE_CSS = `
:root{color-scheme:light dark;--bg:#f4f5f8;--card:#fff;--text:#1c1d22;--muted:#6b6f7a;--line:#e3e5ea;--accent:#2a6df4;--code:#eef0f4}
@media (prefers-color-scheme:dark){:root{--bg:#14161b;--card:#1d2027;--text:#e8eaf0;--muted:#9aa0ad;--line:#2c303a;--accent:#7aa5ff;--code:#272b35}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:16px}
article{background:var(--card);border-radius:16px;padding:8px 24px 24px}
h1{font-size:26px;margin:20px 0 8px}h2{font-size:21px;margin:32px 0 8px;padding-top:8px;border-top:1px solid var(--line)}h3{font-size:17px;margin:24px 0 6px}
a{color:var(--accent)}code,pre{background:var(--code);border-radius:6px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em}
code{padding:1px 5px}pre{padding:12px;overflow-x:auto}
.table{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{border-bottom:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}
li{margin:4px 0}.back{display:inline-block;margin:8px 0}
@media (max-width:600px){article{padding:4px 16px 20px}}`;

function manualPage(markdown) {
  const body = renderMarkdown(markdown)
    // The last section of the file is for developers and points at a file outside the app
    .replace(/<h2 id="ontwikkelen">[\s\S]*$/, '');
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Handleiding Energie Dashboard</title><style>${PAGE_CSS}</style></head>
<body><main><a class="back" href="/">← Dashboard</a><article>
${body}
</article></main></body></html>`;
}

module.exports = { renderMarkdown, manualPage };
