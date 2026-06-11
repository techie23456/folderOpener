const btnOpen = document.getElementById("btn-open");
const content = document.getElementById("content");
const breadcrumb = document.getElementById("breadcrumb");
const statusPath = document.getElementById("status-path");
const statusCount = document.getElementById("status-count");

let currentPath = null;

btnOpen.addEventListener("click", async () => {
  const folderPath = await window.api.openFolder();
  if (folderPath) navigateTo(folderPath);
});

async function navigateTo(folderPath) {
  currentPath = folderPath;
  statusPath.textContent = folderPath;
  renderBreadcrumb(folderPath);

  const entries = await window.api.readFolder(folderPath);
  if (!entries) return;
  if (entries.error) {
    content.innerHTML = `<div class="empty-state"><p class="empty-text">Error: ${entries.error}</p></div>`;
    return;
  }

  const folders = entries.filter((e) => e.isDirectory).sort((a, b) => a.name.localeCompare(b.name));
  const files = entries.filter((e) => !e.isDirectory).sort((a, b) => a.name.localeCompare(b.name));
  const sorted = [...folders, ...files];

  statusCount.textContent = `${folders.length} folders, ${files.length} files`;

  if (sorted.length === 0) {
    content.innerHTML = `<div class="empty-state"><svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg><p class="empty-text">This folder is empty</p></div>`;
    return;
  }

  content.innerHTML = `<ul class="file-list">${sorted.map(renderEntry).join("")}</ul>`;

  content.querySelectorAll(".file-item[data-dir]").forEach((el) => {
    el.addEventListener("click", () => navigateTo(el.dataset.path));
  });
}

function renderEntry(entry) {
  const iconSvg = entry.isDirectory
    ? `<svg class="file-icon folder" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>`
    : `<svg class="file-icon file" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
  const dirAttr = entry.isDirectory ? ` data-dir="true"` : "";
  return `<li class="file-item" data-path="${entry.path}"${dirAttr}>${iconSvg}<span class="file-name">${entry.name}</span></li>`;
}

function renderBreadcrumb(folderPath) {
  const parts = folderPath.split(/[/\\]/).filter(Boolean);
  let buildPath = folderPath.startsWith("/") ? "/" : "";

  breadcrumb.innerHTML = parts
    .map((part, i) => {
      buildPath += (buildPath.endsWith("/") ? "" : "/") + part;
      const p = buildPath;
      const isLast = i === parts.length - 1;
      return `<span class="breadcrumb-item${isLast ? " active" : ""}" data-path="${p}">${part}</span>${isLast ? "" : '<span class="breadcrumb-sep">/</span>'}`;
    })
    .join("");

  breadcrumb.querySelectorAll(".breadcrumb-item").forEach((el) => {
    el.addEventListener("click", () => navigateTo(el.dataset.path));
  });
}
