const navigation = document.querySelector("#wiki-navigation");
const content = document.querySelector("#wiki-content");
const search = document.querySelector("#wiki-search");

let pages = [];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderInline(source) {
  let value = escapeHtml(source);
  const code = [];

  value = value.replace(/`([^`]+)`/g, (_, text) => {
    const index = code.push(`<code>${text}</code>`) - 1;
    return `\u0000CODE${index}\u0000`;
  });
  value = value.replace(/\[\[([^|\]#]+)(?:#[^|\]]+)?(?:\|([^\]]+))?\]\]/g, (_, slug, label) => {
    const target = slug.trim();
    return `<a href="#${encodeURIComponent(target)}">${label || target}</a>`;
  });
  value = value.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
  );
  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  value = value.replace(/\u0000CODE(\d+)\u0000/g, (_, index) => code[Number(index)]);
  return value;
}

function renderTable(lines) {
  const rows = lines.map((line) =>
    line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim())
  );
  const header = rows[0];
  const body = rows.slice(2);
  return `<div class="table-wrap"><table><thead><tr>${header.map((cell) =>
    `<th>${renderInline(cell)}</th>`).join("")}</tr></thead><tbody>${body.map((row) =>
    `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`
  ).join("")}</tbody></table></div>`;
}

function renderMarkdown(markdown) {
  const source = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  const lines = source.split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let listType = null;
  let inCode = false;
  let codeLines = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };
  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    if (line.startsWith("```")) {
      flushParagraph();
      closeList();
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = [];
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (line.includes("|") && lines[index + 1]?.match(/^\s*\|?[\s:|-]+\|/)) {
      flushParagraph();
      closeList();
      const tableLines = [line, lines[index + 1]];
      index += 2;
      while (index < lines.length && lines[index].includes("|")) {
        tableLines.push(lines[index]);
        index += 1;
      }
      index -= 1;
      html.push(renderTable(tableLines));
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }

    const listItem = line.match(/^\s*([-*]|\d+\.)\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      const nextType = /\d+\./.test(listItem[1]) ? "ol" : "ul";
      if (listType !== nextType) {
        closeList();
        html.push(`<${nextType}>`);
        listType = nextType;
      }
      html.push(`<li>${renderInline(listItem[2])}</li>`);
      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      closeList();
      html.push(`<blockquote>${renderInline(line.slice(2))}</blockquote>`);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    paragraph.push(line.trim());
  }

  flushParagraph();
  closeList();
  return html.join("\n");
}

function renderNavigation(filter = "") {
  const query = filter.trim().toLocaleLowerCase("ru");
  const visible = pages.filter((page) =>
    `${page.title} ${page.slug} ${page.section}`.toLocaleLowerCase("ru").includes(query)
  );
  const sections = new Map();
  for (const page of visible) {
    if (!sections.has(page.section)) sections.set(page.section, []);
    sections.get(page.section).push(page);
  }
  navigation.innerHTML = [...sections].map(([section, sectionPages]) => `
    <section class="nav-section">
      <h2>${escapeHtml(section)}</h2>
      ${sectionPages.map((page) =>
        `<a href="#${encodeURIComponent(page.slug)}" data-slug="${escapeHtml(page.slug)}">${escapeHtml(page.title)}</a>`
      ).join("")}
    </section>
  `).join("") || '<p class="empty">Ничего не найдено</p>';
  markActivePage();
}

function markActivePage() {
  const slug = decodeURIComponent(location.hash.slice(1)) || "index";
  navigation.querySelectorAll("a").forEach((link) => {
    link.classList.toggle("active", link.dataset.slug === slug);
  });
}

async function openPage() {
  const requested = decodeURIComponent(location.hash.slice(1)) || "index";
  const page = pages.find((item) => item.slug === requested) || pages[0];
  if (!page) return;

  content.innerHTML = '<p class="loading">Загрузка страницы…</p>';
  markActivePage();
  try {
    const response = await fetch(`content/${page.path}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    content.innerHTML = renderMarkdown(await response.text());
    document.title = `${page.title} — База знаний`;
    content.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    content.innerHTML = `
      <h1>Страница недоступна</h1>
      <p>Не удалось загрузить <code>${escapeHtml(page.path)}</code>.</p>
      <p class="error">${escapeHtml(error.message)}</p>
    `;
  }
}

async function initialize() {
  try {
    const response = await fetch("manifest.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    pages = await response.json();
    renderNavigation();
    await openPage();
  } catch (error) {
    content.innerHTML = `<h1>Вики недоступна</h1><p class="error">${escapeHtml(error.message)}</p>`;
  }
}

search.addEventListener("input", () => renderNavigation(search.value));
window.addEventListener("hashchange", openPage);
initialize();
