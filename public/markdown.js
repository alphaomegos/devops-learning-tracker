// A small, deliberately limited Markdown renderer for reviewed question content.
// Every text fragment is escaped; raw HTML, images and unsafe URLs are inert.
export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

export function renderInline(value = '') {
  const text = String(value);
  const tokens = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;
  let output = '';
  let position = 0;
  for (const match of text.matchAll(tokens)) {
    output += escapeHtml(text.slice(position, match.index));
    if (match[1] !== undefined) output += `<code>${escapeHtml(match[1])}</code>`;
    else if (match[2] !== undefined) output += `<strong>${escapeHtml(match[2])}</strong>`;
    else {
      let url;
      try { url = new URL(match[4]); } catch { /* Render malformed links as text. */ }
      output += url?.protocol === 'https:' ? `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(match[3])}</a>` : escapeHtml(match[0]);
    }
    position = match.index + match[0].length;
  }
  return output + escapeHtml(text.slice(position));
}

export function renderMarkdown(value = '') {
  const lines = String(value).replace(/\r\n/g, '\n').split('\n');
  const output = [];
  const listItem = (line) => line.match(/^\s*(?:([-*])|\d+[.)])\s+(.+)$/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = line.match(/^\s*(`{3,}|~{3,})([\w+-]*)\s*$/);
    if (fence) {
      const code = [];
      const end = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      i++;
      while (i < lines.length && !end.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      output.push(`<pre tabindex="0"><code${fence[2] ? ` class="language-${escapeHtml(fence[2])}"` : ''}>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) { output.push(`<h3>${renderInline(heading[1])}</h3>`); i++; continue; }
    const item = listItem(line);
    if (item) {
      const tag = item[1] ? 'ul' : 'ol';
      const entries = [];
      while (i < lines.length) {
        const next = listItem(lines[i]);
        if (!next || (next[1] ? 'ul' : 'ol') !== tag) break;
        const parts = [next[2]];
        i++;
        while (i < lines.length && /^ {2,}\S/.test(lines[i]) && !listItem(lines[i]) && !/^\s*(`{3,}|~{3,})/.test(lines[i])) parts.push(lines[i++].trim());
        entries.push(`<li>${renderInline(parts.join(' '))}</li>`);
      }
      output.push(`<${tag}>${entries.join('')}</${tag}>`);
      continue;
    }
    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^\s*(`{3,}|~{3,})/.test(lines[i]) && !/^#{1,6}\s/.test(lines[i]) && !listItem(lines[i])) paragraph.push(lines[i++]);
    output.push(`<p>${renderInline(paragraph.join('\n')).replaceAll('\n', '<br>')}</p>`);
  }
  return output.join('');
}
