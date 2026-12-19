// ============================================
// DevFlow — Developer Productivity Toolkit
// MIT License
// ============================================

const $ = (selector) => document.querySelector(selector);

const tools = [
  {
    id: "json",
    name: "JSON Formatter",
    icon: "{}",
    description: "Format, validate and minify JSON data."
  },
  {
    id: "snippets",
    name: "Code Snippets",
    icon: "</>",
    description: "Save and organise reusable code snippets."
  },
  {
    id: "base64",
    name: "Base64 Toolkit",
    icon: "64",
    description: "Encode and decode Unicode text."
  },
  {
    id: "text",
    name: "Text Toolkit",
    icon: "Aa",
    description: "Count words and transform text."
  },
  {
    id: "markdown",
    name: "Markdown Preview",
    icon: "M↓",
    description: "Write Markdown with a live preview."
  }
];

let currentPage = "dashboard";
let toastTimer;
let memoryStorage = {};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(`devflow:${key}`);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return memoryStorage[key] ?? fallback;
  }
}

function writeStorage(key, value) {
  memoryStorage[key] = value;

  try {
    localStorage.setItem(
      `devflow:${key}`,
      JSON.stringify(value)
    );
    return true;
  } catch {
    toast("Browser storage unavailable. Changes are temporary.");
    return false;
  }
}

let snippets = readStorage("snippets", []);

if (!Array.isArray(snippets)) {
  snippets = [];
}

let theme = readStorage("theme", "dark");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function toast(message) {
  const element = $("#toast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 2400);
}

async function copyText(value) {
  if (!value) {
    toast("Nothing to copy.");
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    toast("Copied to clipboard.");
  } catch {
    toast("Clipboard unavailable. Select and copy the text manually.");
  }
}

function applyTheme() {
  document.documentElement.dataset.theme =
    theme === "light" ? "light" : "dark";

  $("#theme-toggle").textContent =
    theme === "light" ? "☾" : "☀";
}

$("#theme-toggle").addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  writeStorage("theme", theme);
  applyTheme();
});

$("#menu-toggle").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

function renderNavigation() {
  $("#navigation").innerHTML = `
    <div class="nav-label">Workspace</div>

    <button class="nav-link"
            data-page="dashboard">
      <span class="nav-icon">▦</span>
      Dashboard
    </button>

    <div class="nav-label">Developer Tools</div>

    ${tools.map(tool => `
      <button class="nav-link"
              data-page="${tool.id}">
        <span class="nav-icon">${tool.icon}</span>
        ${tool.name}
      </button>
    `).join("")}
  `;

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === currentPage
    );

    button.addEventListener("click", () => {
      navigate(button.dataset.page);
    });
  });
}

function heading(title, description) {
  return `
    <div class="page-heading">
      <h2>${escapeHTML(title)}</h2>
      <p>${escapeHTML(description)}</p>
    </div>
  `;
}

function navigate(page) {
  const tool = tools.find(item => item.id === page);

  currentPage = tool ? page : "dashboard";

  $("#current-page").textContent =
    tool ? tool.name : "Dashboard";

  $("#sidebar").classList.remove("open");

  renderNavigation();

  const pages = {
    dashboard: renderDashboard,
    json: renderJSON,
    snippets: renderSnippets,
    base64: renderBase64,
    text: renderText,
    markdown: renderMarkdown
  };

  pages[currentPage]();

  window.scrollTo(0, 0);
}

function renderDashboard() {
  $("#content").innerHTML = `
    <section class="hero">
      <div class="eyebrow">Developer Workspace</div>
      <h2>Build with DevFlow.</h2>
      <p>
        Your everyday developer utilities in one
        clean, local-first workspace.
      </p>
    </section>

    <div class="stats-grid">
      <div class="stat">
        <strong>${tools.length}</strong>
        <span>Available tools</span>
      </div>

      <div class="stat">
        <strong>${snippets.length}</strong>
        <span>Saved snippets</span>
      </div>

      <div class="stat">
        <strong>Local</strong>
        <span>Data processing</span>
      </div>
    </div>

    <h3 class="section-title">Explore tools</h3>

    <div class="tool-grid">
      ${tools.map(tool => `
        <button class="tool-card"
                data-open="${tool.id}">
          <div class="tool-icon">${tool.icon}</div>
          <h3>${tool.name}</h3>
          <p>${tool.description}</p>
          <span class="card-arrow">Open tool →</span>
        </button>
      `).join("")}
    </div>
  `;

  document.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.open);
    });
  });
}

// ============================================
// JSON Formatter
// ============================================

function renderJSON() {
  $("#content").innerHTML = `
    ${heading("JSON Formatter",
      "Validate, format and minify JSON data.")}

    <div class="panel">
      <div class="editor-grid">
        <div class="field">
          <label for="json-input">JSON input</label>
          <textarea id="json-input"
            placeholder='{"name":"DevFlow"}'></textarea>
        </div>

        <div class="field">
          <label for="json-output">Result</label>
          <textarea id="json-output" readonly
            placeholder="Formatted JSON appears here."></textarea>
        </div>
      </div>

      <div class="toolbar">
        <button class="btn btn-primary" id="format-json">
          Format JSON
        </button>
        <button class="btn" id="minify-json">Minify</button>
        <button class="btn" id="sample-json">Load sample</button>
        <button class="btn" id="copy-json">Copy</button>
        <button class="btn" id="clear-json">Clear</button>
      </div>

      <div id="json-status" class="message"
           role="status"></div>
    </div>
  `;

  const input = $("#json-input");
  const output = $("#json-output");
  const status = $("#json-status");

  function process(minify = false) {
    try {
      const data = JSON.parse(input.value);

      output.value = JSON.stringify(
        data,
        null,
        minify ? 0 : 2
      );

      status.className = "message success";
      status.textContent = "Valid JSON.";
    } catch (error) {
      output.value = "";
      status.className = "message error";
      status.textContent = `Invalid JSON: ${error.message}`;
    }
  }

  $("#format-json").onclick = () => process();
  $("#minify-json").onclick = () => process(true);

  $("#sample-json").onclick = () => {
    input.value = JSON.stringify({
      project: "DevFlow",
      version: "1.0.0",
      openSource: true,
      tools: ["JSON", "Snippets", "Markdown"]
    });

    process();
  };

  $("#copy-json").onclick = () => copyText(output.value);

  $("#clear-json").onclick = () => {
    input.value = "";
    output.value = "";
    status.textContent = "";
  };
}

// ============================================
// Code Snippet Manager
// ============================================

function renderSnippets() {
  $("#content").innerHTML = `
    ${heading("Code Snippets",
      "Store and organise reusable code locally.")}

    <div class="panel">
      <h3 id="snippet-heading">Create snippet</h3>

      <form id="snippet-form">
        <div class="editor-grid">
          <div class="field">
            <label for="snippet-title">Title</label>
            <input id="snippet-title" required
              maxlength="100"
              placeholder="e.g. Array sorting">
          </div>

          <div class="field">
            <label for="snippet-language">Language</label>
            <input id="snippet-language" required
              maxlength="50"
              placeholder="e.g. JavaScript">
          </div>
        </div>

        <div class="field">
          <label for="snippet-code">Code</label>
          <textarea id="snippet-code" required
            placeholder="Paste your code here."></textarea>
        </div>

        <div class="toolbar">
          <button class="btn btn-primary" type="submit"
                  id="save-snippet">
            Save snippet
          </button>

          <button class="btn" type="button"
                  id="cancel-edit" hidden>
            Cancel edit
          </button>
        </div>
      </form>
    </div>

    <div class="panel">
      <h3>Saved snippets</h3>

      <div class="field">
        <label for="snippet-search">Search</label>
        <input id="snippet-search"
          placeholder="Search title, language or code">
      </div>

      <div id="snippet-list" class="snippet-list"></div>
    </div>
  `;

  let editingId = null;

  function resetForm() {
    editingId = null;
    $("#snippet-form").reset();
    $("#snippet-heading").textContent = "Create snippet";
    $("#save-snippet").textContent = "Save snippet";
    $("#cancel-edit").hidden = true;
  }

  function displayList() {
    const query = $("#snippet-search").value
      .trim()
      .toLowerCase();

    const filtered = snippets.filter(item =>
      `${item.title} ${item.language} ${item.code}`
        .toLowerCase()
        .includes(query)
    );

    const list = $("#snippet-list");

    if (!filtered.length) {
      list.innerHTML = `
        <div class="empty">
          No matching snippets found.
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.map(item => `
      <article class="snippet">
        <h4>${escapeHTML(item.title)}</h4>
        <div class="snippet-meta">
          ${escapeHTML(item.language)}
        </div>

        <pre>${escapeHTML(item.code)}</pre>

        <div class="toolbar">
          <button class="btn"
            data-action="copy"
            data-id="${escapeHTML(item.id)}">
            Copy
          </button>

          <button class="btn"
            data-action="edit"
            data-id="${escapeHTML(item.id)}">
            Edit
          </button>

          <button class="btn btn-danger"
            data-action="delete"
            data-id="${escapeHTML(item.id)}">
            Delete
          </button>
        </div>
      </article>
    `).join("");
  }

  $("#snippet-form").onsubmit = (event) => {
    event.preventDefault();

    const title = $("#snippet-title").value.trim();
    const language = $("#snippet-language").value.trim();
    const code = $("#snippet-code").value;

    if (!title || !language || !code.trim()) {
      toast("Complete all snippet fields.");
      return;
    }

    const item = {
      id: editingId || (
        globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`
      ),
      title,
      language,
      code
    };

    if (editingId) {
      snippets = snippets.map(existing =>
        existing.id === editingId ? item : existing
      );
    } else {
      snippets.unshift(item);
    }

    const saved = writeStorage("snippets", snippets);

    resetForm();
    displayList();

    if (saved) toast("Snippet saved.");
  };

  $("#cancel-edit").onclick = resetForm;
  $("#snippet-search").oninput = displayList;

  $("#snippet-list").onclick = (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const item = snippets.find(
      snippet => snippet.id === button.dataset.id
    );

    if (!item) return;

    if (button.dataset.action === "copy") {
      copyText(item.code);
    }

    if (button.dataset.action === "edit") {
      editingId = item.id;

      $("#snippet-title").value = item.title;
      $("#snippet-language").value = item.language;
      $("#snippet-code").value = item.code;

      $("#snippet-heading").textContent = "Edit snippet";
      $("#save-snippet").textContent = "Update snippet";
      $("#cancel-edit").hidden = false;

      $("#snippet-title").focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (button.dataset.action === "delete") {
      if (!confirm(`Delete "${item.title}"?`)) return;

      snippets = snippets.filter(
        snippet => snippet.id !== item.id
      );

      const saved = writeStorage("snippets", snippets);

      if (editingId === item.id) resetForm();

      displayList();

      if (saved) toast("Snippet deleted.");
    }
  };

  displayList();
}

// ============================================
// Base64 Encoder / Decoder
// ============================================

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function decodeBase64(text) {
  const binary = atob(text.trim());
  const bytes = Uint8Array.from(
    binary,
    char => char.charCodeAt(0)
  );

  return new TextDecoder("utf-8", {
    fatal: true
  }).decode(bytes);
}

function renderBase64() {
  $("#content").innerHTML = `
    ${heading("Base64 Toolkit",
      "Encode and decode UTF-8 text locally.")}

    <div class="panel">
      <div class="editor-grid">
        <div class="field">
          <label for="base-input">Input</label>
          <textarea id="base-input"
            placeholder="Enter text or Base64 data."></textarea>
        </div>

        <div class="field">
          <label for="base-output">Result</label>
          <textarea id="base-output" readonly></textarea>
        </div>
      </div>

      <div class="toolbar">
        <button class="btn btn-primary" id="encode">
          Encode
        </button>
        <button class="btn" id="decode">Decode</button>
        <button class="btn" id="copy-base">Copy</button>
        <button class="btn" id="clear-base">Clear</button>
      </div>

      <div id="base-status" class="message"
           role="status"></div>
    </div>
  `;

  function process(decode = false) {
    const input = $("#base-input").value;
    const output = $("#base-output");
    const status = $("#base-status");

    try {
      output.value = decode
        ? decodeBase64(input)
        : encodeBase64(input);

      status.className = "message success";
      status.textContent = "Conversion successful.";
    } catch {
      output.value = "";
      status.className = "message error";
      status.textContent =
        "Invalid Base64 input or non-UTF-8 data.";
    }
  }

  $("#encode").onclick = () => process();
  $("#decode").onclick = () => process(true);

  $("#copy-base").onclick = () =>
    copyText($("#base-output").value);

  $("#clear-base").onclick = () => {
    $("#base-input").value = "";
    $("#base-output").value = "";
    $("#base-status").textContent = "";
  };
}

// ============================================
// Text Toolkit
// ============================================

function renderText() {
  $("#content").innerHTML = `
    ${heading("Text Toolkit",
      "Analyse and transform text instantly.")}

    <div class="stats-grid">
      <div class="stat">
        <strong id="word-count">0</strong>
        <span>Words</span>
      </div>

      <div class="stat">
        <strong id="char-count">0</strong>
        <span>Characters</span>
      </div>

      <div class="stat">
        <strong id="line-count">0</strong>
        <span>Lines</span>
      </div>
    </div>

    <div class="panel">
      <div class="field">
        <label for="text-input">Text editor</label>
        <textarea id="text-input"
          placeholder="Type or paste your text here."></textarea>
      </div>

      <div class="toolbar">
        <button class="btn btn-primary" id="uppercase">
          UPPERCASE
        </button>
        <button class="btn" id="lowercase">
          lowercase
        </button>
        <button class="btn" id="trim-text">Trim</button>
        <button class="btn" id="copy-text">Copy</button>
        <button class="btn" id="clear-text">Clear</button>
      </div>
    </div>
  `;

  const input = $("#text-input");

  function update() {
    const value = input.value;
    const trimmed = value.trim();

    $("#word-count").textContent =
      trimmed ? trimmed.split(/\s+/u).length : 0;

    $("#char-count").textContent =
      Array.from(value).length;

    $("#line-count").textContent =
      value ? value.split(/\r\n|\r|\n/).length : 0;
  }

  input.oninput = update;

  $("#uppercase").onclick = () => {
    input.value = input.value.toUpperCase();
    update();
  };

  $("#lowercase").onclick = () => {
    input.value = input.value.toLowerCase();
    update();
  };

  $("#trim-text").onclick = () => {
    input.value = input.value.trim();
    update();
  };

  $("#copy-text").onclick = () => copyText(input.value);

  $("#clear-text").onclick = () => {
    input.value = "";
    update();
  };
}

// ============================================
// Safe Markdown Preview
// ============================================

// Supports headings, paragraphs, bold, italic,
// inline code, fenced code blocks and bullet lists.
// Raw HTML is escaped rather than executed.

function inlineMarkdown(text) {
  const escaped = escapeHTML(text);

  return escaped
    .split(/(`[^`]+`)/g)
    .map(part => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return `<code>${part.slice(1, -1)}</code>`;
      }

      return part
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>");
    })
    .join("");
}

function markdownToHTML(source) {
  const lines = source.split(/\r?\n/);

  let html = "";
  let inCode = false;
  let inList = false;
  let code = [];

  function closeList() {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
  }

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      closeList();

      if (inCode) {
        html += `<pre><code>${escapeHTML(
          code.join("\n")
        )}</code></pre>`;

        code = [];
        inCode = false;
      } else {
        inCode = true;
      }

      continue;
    }

    if (inCode) {
      code.push(line);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    const listMatch = line.match(/^\s*[-*]\s+(.+)$/);

    if (headingMatch) {
      closeList();

      const level = headingMatch[1].length;

      html += `<h${level}>${inlineMarkdown(
        headingMatch[2]
      )}</h${level}>`;

    } else if (listMatch) {
      if (!inList) {
        html += "<ul>";
        inList = true;
      }

      html += `<li>${inlineMarkdown(listMatch[1])}</li>`;

    } else {
      closeList();

      if (line.trim()) {
        html += `<p>${inlineMarkdown(line)}</p>`;
      }
    }
  }

  closeList();

  if (inCode) {
    html += `<pre><code>${escapeHTML(
      code.join("\n")
    )}</code></pre>`;
  }

  return html;
}

function renderMarkdown() {
  $("#content").innerHTML = `
    ${heading("Markdown Preview",
      "Write Markdown and preview the rendered result.")}

    <div class="panel">
      <div class="editor-grid">
        <div class="field">
          <label for="md-input">Markdown editor</label>
          <textarea id="md-input"></textarea>
        </div>

        <div class="field">
          <span class="field-label">Live preview</span>
          <div id="md-preview" class="preview"></div>
        </div>
      </div>

      <div class="toolbar">
        <button class="btn btn-primary" id="copy-md">
          Copy Markdown
        </button>
        <button class="btn" id="clear-md">Clear</button>
      </div>
    </div>
  `;

  const input = $("#md-input");
  const preview = $("#md-preview");

  input.value = [
    "# DevFlow",
    "",
    "A **developer productivity toolkit**.",
    "",
    "## Features",
    "",
    "- JSON formatting",
    "- Code snippets",
    "- Markdown preview",
    "",
    "Use `npm run dev` to start."
  ].join("\n");

  function update() {
    preview.innerHTML = markdownToHTML(input.value);
  }

  input.oninput = update;

  $("#copy-md").onclick = () => copyText(input.value);

  $("#clear-md").onclick = () => {
    input.value = "";
    update();
  };

  update();
}

// ============================================
// Application Initialization
// ============================================

applyTheme();
navigate("dashboard");
