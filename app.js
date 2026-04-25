const fileInput = document.querySelector("#fileInput");
const folderInput = document.querySelector("#folderInput");
const filesBtn = document.querySelector("#filesBtn");
const folderBtn = document.querySelector("#folderBtn");
const dropZone = document.querySelector("#dropZone");
const sampleBtn = document.querySelector("#sampleBtn");
const clearBtn = document.querySelector("#clearBtn");
const summaryTitle = document.querySelector("#summaryTitle");
const scanStatus = document.querySelector("#scanStatus");
const totalLinesEl = document.querySelector("#totalLines");
const codeLinesEl = document.querySelector("#codeLines");
const commentLinesEl = document.querySelector("#commentLines");
const blankLinesEl = document.querySelector("#blankLines");
const dependencyCountEl = document.querySelector("#dependencyCount");
const qualityCountEl = document.querySelector("#qualityCount");
const languageChart = document.querySelector("#languageChart");
const chartEmpty = document.querySelector("#chartEmpty");
const languageList = document.querySelector("#languageList");
const fileTable = document.querySelector("#fileTable");
const fileCount = document.querySelector("#fileCount");
const dependencySummary = document.querySelector("#dependencySummary");
const dependencyList = document.querySelector("#dependencyList");
const qualitySummary = document.querySelector("#qualitySummary");
const qualityList = document.querySelector("#qualityList");
const treeSummary = document.querySelector("#treeSummary");
const treeOutput = document.querySelector("#treeOutput");

const chartColors = ["#118a8a", "#3267d6", "#c4516d", "#b7791f", "#33845a", "#7757b8", "#4a5568", "#dd6b20"];

const languageRules = {
  ".c": "C",
  ".h": "C/C++ Header",
  ".hpp": "C++",
  ".hh": "C++",
  ".hxx": "C++",
  ".cpp": "C++",
  ".cc": "C++",
  ".cxx": "C++",
  ".java": "Java",
  ".py": "Python",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".html": "HTML",
  ".htm": "HTML",
  ".css": "CSS",
  ".scss": "SCSS",
  ".php": "PHP",
  ".rb": "Ruby",
  ".go": "Go",
  ".rs": "Rust",
  ".swift": "Swift",
  ".kt": "Kotlin",
  ".kts": "Kotlin",
  ".sql": "SQL",
  ".sh": "Shell",
  ".bash": "Shell",
  ".json": "JSON",
  ".xml": "XML",
  ".md": "Markdown"
};

const commentRules = {
  Python: { single: ["#"], multi: [['"""', '"""'], ["'''", "'''"]] },
  Ruby: { single: ["#"], multi: [["=begin", "=end"]] },
  Shell: { single: ["#"], multi: [] },
  SQL: { single: ["--"], multi: [["/*", "*/"]] },
  HTML: { single: [], multi: [["<!--", "-->"]] },
  XML: { single: [], multi: [["<!--", "-->"]] },
  CSS: { single: [], multi: [["/*", "*/"]] },
  SCSS: { single: ["//"], multi: [["/*", "*/"]] },
  default: { single: ["//"], multi: [["/*", "*/"]] }
};

const sampleFiles = [
  {
    name: "include/vector_math.h",
    text: `#pragma once
#include <vector>

namespace engine {
template <typename T>
class VectorMath {
public:
  // Adds two vectors
  std::vector<T> add(const std::vector<T>& a, const std::vector<T>& b);
};
}`
  },
  {
    name: "src/main.c",
    text: `#include <stdio.h>

/* Application entry point */
int main(void) {
  printf("hello");
  return 0;
}`
  },
  {
    name: "scripts/report.py",
    text: `import json

# Build a short report
def summarize(items):
    """Return count and values."""
    return {"count": len(items), "items": items}
`
  },
  {
    name: "web/app.js",
    text: `const state = {};
import React from "react";
import axios from "axios";

// Render dashboard
function render() {
  document.body.dataset.ready = "true";
}
`
  },
  {
    name: "web/package.json",
    text: `{
  "dependencies": {
    "react": "^18.2.0",
    "axios": "^1.6.0",
    "lodash": "^4.17.21"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}`
  },
  {
    name: "requirements.txt",
    text: `flask==3.0.0
requests>=2.31.0
numpy==1.26.0`
  },
  {
    name: "src/Main.java",
    text: `import org.springframework.boot.SpringApplication;

public class Main {
  public static void main(String[] args) {
    SpringApplication.run(Main.class, args);
  }
}`
  },
  {
    name: "pom.xml",
    text: `<project>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter</artifactId>
      <version>3.2.0</version>
    </dependency>
    <dependency>
      <groupId>com.google.guava</groupId>
      <artifactId>guava</artifactId>
      <version>32.1.3-jre</version>
    </dependency>
  </dependencies>
</project>`
  },
  {
    name: "src/main-copy.c",
    text: `#include <stdio.h>

/* Application entry point */
int main(void) {
  printf("hello");
  return 0;
}`
  }
];

fileInput.addEventListener("change", async (event) => {
  await analyzeFiles([...event.target.files]);
});

folderInput.addEventListener("change", async (event) => {
  await analyzeFiles([...event.target.files]);
});

filesBtn.addEventListener("click", () => fileInput.click());
folderBtn.addEventListener("click", () => folderInput.click());

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("is-dragging");
});

dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragging"));

dropZone.addEventListener("drop", async (event) => {
  event.preventDefault();
  dropZone.classList.remove("is-dragging");
  await analyzeFiles([...event.dataTransfer.files]);
});

sampleBtn.addEventListener("click", () => {
  const results = sampleFiles.map((file) => analyzeTextFile(file.name, file.text));
  renderDashboard(results);
});

clearBtn.addEventListener("click", () => {
  fileInput.value = "";
  folderInput.value = "";
  renderDashboard([]);
});

async function analyzeFiles(files) {
  scanStatus.textContent = "Scanning files...";
  const readableFiles = files.filter((file) => !shouldSkipFile(file.webkitRelativePath || file.name));
  const results = [];

  for (const file of readableFiles) {
    try {
      const text = await file.text();
      if (looksBinary(text)) continue;
      results.push(analyzeTextFile(file.webkitRelativePath || file.name, text));
    } catch {
      results.push({
        name: file.webkitRelativePath || file.name,
        language: "Unreadable",
        total: 0,
        code: 0,
        comments: 0,
        blanks: 0
      });
    }
  }

  renderDashboard(results);
}

function analyzeTextFile(name, text) {
  const language = detectLanguage(name, text);
  const stats = countLines(text, language);
  return {
    name,
    text,
    language,
    hash: fingerprint(text),
    ...stats
  };
}

function detectLanguage(name, text) {
  const lower = name.toLowerCase();
  const extension = Object.keys(languageRules)
    .sort((a, b) => b.length - a.length)
    .find((ext) => lower.endsWith(ext));

  if (extension === ".h") return detectHeaderLanguage(text);
  if (extension) return languageRules[extension];

  const trimmed = text.trimStart();
  if (trimmed.startsWith("#!/usr/bin/env python") || trimmed.startsWith("#!/usr/bin/python")) return "Python";
  if (trimmed.startsWith("#!/bin/bash") || trimmed.startsWith("#!/bin/sh")) return "Shell";
  if (/\bpackage\s+main\b|\bfunc\s+main\s*\(/.test(text)) return "Go";
  if (/\bfn\s+main\s*\(|\blet\s+mut\b/.test(text)) return "Rust";
  if (/\bpublic\s+class\b|\bSystem\.out\.println\b/.test(text)) return "Java";
  if (/\bdef\s+\w+\s*\(|\bimport\s+\w+/.test(text)) return "Python";
  if (/<html[\s>]|<!doctype html/i.test(text)) return "HTML";
  if (/\bfunction\s+\w+\s*\(|=>|console\.log/.test(text)) return "JavaScript";
  return "Plain Text";
}

function detectHeaderLanguage(text) {
  const cppHints = [
    /\bclass\s+\w+/,
    /\bnamespace\s+\w+/,
    /\btemplate\s*</,
    /\bstd::/,
    /#include\s*<iostream>/,
    /\bpublic:|\bprivate:|\bprotected:/
  ];

  const cHints = [
    /#include\s*<stdio\.h>/,
    /#include\s*<stdlib\.h>/,
    /\btypedef\s+struct\b/,
    /\bvoid\s+\w+\s*\([^)]*\);/
  ];

  const cppScore = cppHints.reduce((score, regex) => score + Number(regex.test(text)), 0);
  const cScore = cHints.reduce((score, regex) => score + Number(regex.test(text)), 0);
  if (cppScore > cScore) return "C++";
  if (cScore > 0) return "C";
  return "C/C++ Header";
}

function countLines(text, language) {
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines = normalized.length ? normalized.split("\n") : [];
  const rules = commentRules[language] || commentRules.default;
  let inBlock = null;
  let code = 0;
  let comments = 0;
  let blanks = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      blanks += 1;
      continue;
    }

    const result = classifyLine(trimmed, rules, inBlock);
    inBlock = result.inBlock;
    if (result.hasComment) comments += 1;
    if (result.hasCode) code += 1;
  }

  return {
    total: lines.length,
    code,
    comments,
    blanks
  };
}

function classifyLine(line, rules, activeBlock) {
  let index = 0;
  let hasCode = false;
  let hasComment = false;
  let inBlock = activeBlock;

  while (index < line.length) {
    const rest = line.slice(index);

    if (inBlock) {
      hasComment = true;
      const endIndex = rest.indexOf(inBlock[1]);
      if (endIndex === -1) return { hasCode, hasComment, inBlock };
      index += endIndex + inBlock[1].length;
      inBlock = null;
      continue;
    }

    const singleMatch = firstTokenIndex(rest, rules.single);
    const blockMatch = firstBlockIndex(rest, rules.multi);
    const nextComment = minMatch(singleMatch, blockMatch);

    if (!nextComment) {
      if (rest.trim()) hasCode = true;
      break;
    }

    const before = rest.slice(0, nextComment.index);
    if (before.trim()) hasCode = true;
    hasComment = true;

    if (nextComment.type === "single") break;
    const afterStart = nextComment.index + nextComment.token[0].length;
    const endIndex = rest.indexOf(nextComment.token[1], afterStart);
    if (endIndex === -1) {
      inBlock = nextComment.token;
      break;
    }
    index += endIndex + nextComment.token[1].length;
  }

  return { hasCode, hasComment, inBlock };
}

function firstTokenIndex(text, tokens) {
  return tokens
    .map((token) => ({ type: "single", token, index: text.indexOf(token) }))
    .filter((match) => match.index >= 0)
    .sort((a, b) => a.index - b.index)[0];
}

function firstBlockIndex(text, tokens) {
  return tokens
    .map((token) => ({ type: "block", token, index: text.indexOf(token[0]) }))
    .filter((match) => match.index >= 0)
    .sort((a, b) => a.index - b.index)[0];
}

function minMatch(a, b) {
  if (!a) return b;
  if (!b) return a;
  return a.index <= b.index ? a : b;
}

function shouldSkipFile(name) {
  return /(^|\/)(node_modules|vendor|dist|build|\.git)\//.test(name) || /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|mp4|mov)$/i.test(name);
}

function looksBinary(text) {
  return text.includes("\u0000");
}

function getBaseName(path) {
  return path.split("/").pop() || path;
}

function normalizeNodePackage(name) {
  if (!name || name.startsWith(".") || name.startsWith("/")) return "";
  if (name.startsWith("@")) return name.split("/").slice(0, 2).join("/");
  return name.split("/")[0];
}

function xmlValue(xml, tagName) {
  const match = xml.match(new RegExp(`<${tagName}>\\s*([\\s\\S]*?)\\s*<\\/${tagName}>`));
  return match ? match[1].trim() : "";
}

function fingerprint(text) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return "";
  let hash = 2166136261;
  for (let index = 0; index < normalized.length; index += 1) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return String(hash >>> 0);
}

function renderDashboard(results) {
  const totals = results.reduce(
    (sum, file) => {
      sum.total += file.total;
      sum.code += file.code;
      sum.comments += file.comments;
      sum.blanks += file.blanks;
      return sum;
    },
    { total: 0, code: 0, comments: 0, blanks: 0 }
  );

  const languageTotals = results.reduce((map, file) => {
    if (!map[file.language]) map[file.language] = { lines: 0, files: 0 };
    map[file.language].lines += file.total;
    map[file.language].files += 1;
    return map;
  }, {});

  const languages = Object.entries(languageTotals)
    .map(([name, data]) => ({
      name,
      ...data,
      percent: totals.total ? (data.lines / totals.total) * 100 : 0
    }))
    .sort((a, b) => b.lines - a.lines);
  const dependencies = detectDependencies(results);
  const qualityAlerts = detectQualityAlerts(results, dependencies);
  const tree = buildTreeOutput(results.map((file) => file.name));

  summaryTitle.textContent = results.length ? `${results.length} file${results.length === 1 ? "" : "s"} analyzed` : "No files scanned yet";
  scanStatus.textContent = results.length ? `${languages.length} language${languages.length === 1 ? "" : "s"} detected` : "Waiting for input";
  fileCount.textContent = `${results.length} file${results.length === 1 ? "" : "s"}`;
  totalLinesEl.textContent = formatNumber(totals.total);
  codeLinesEl.textContent = formatNumber(totals.code);
  commentLinesEl.textContent = formatNumber(totals.comments);
  blankLinesEl.textContent = formatNumber(totals.blanks);
  dependencyCountEl.textContent = formatNumber(dependencies.length);
  qualityCountEl.textContent = formatNumber(qualityAlerts.length);
  dependencySummary.textContent = `${dependencies.length} found`;
  qualitySummary.textContent = `${qualityAlerts.length} alert${qualityAlerts.length === 1 ? "" : "s"}`;
  treeSummary.textContent = results.length ? "project/" : "No files";
  treeOutput.textContent = tree;

  renderLanguageList(languages);
  drawChart(languages);
  renderDependencies(dependencies);
  renderQualityAlerts(qualityAlerts);
  renderFileTable(results);
}

function detectDependencies(files) {
  const usage = collectDependencyUsage(files);
  return files.flatMap((file) => {
    const basename = getBaseName(file.name).toLowerCase();
    if (basename === "requirements.txt") return parseRequirements(file, usage);
    if (basename === "package.json") return parsePackageJson(file, usage);
    if (basename === "pom.xml") return parsePomXml(file, usage);
    return [];
  });
}

function parseRequirements(file, usage) {
  return file.text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && !line.startsWith("-"))
    .map((line) => {
      const match = line.match(/^([A-Za-z0-9_.-]+)\s*([<>=!~].*)?$/);
      if (!match) return null;
      const name = match[1];
      return dependencyRecord("Python", name, match[2] || "latest", file.name, usage);
    })
    .filter(Boolean);
}

function parsePackageJson(file, usage) {
  try {
    const parsed = JSON.parse(file.text);
    const groups = [
      ["Node", "dependencies", parsed.dependencies || {}],
      ["Node dev", "devDependencies", parsed.devDependencies || {}]
    ];
    return groups.flatMap(([ecosystem, group, deps]) =>
      Object.entries(deps).map(([name, version]) => ({
        ...dependencyRecord(ecosystem, name, version, file.name, usage),
        group
      }))
    );
  } catch {
    return [dependencyRecord("Node", "Invalid package.json", "Parse failed", file.name, usage, "error")];
  }
}

function parsePomXml(file, usage) {
  const dependencies = [];
  const dependencyBlocks = file.text.match(/<dependency>[\s\S]*?<\/dependency>/g) || [];
  dependencyBlocks.forEach((block) => {
    const groupId = xmlValue(block, "groupId");
    const artifactId = xmlValue(block, "artifactId");
    if (!artifactId) return;
    dependencies.push(dependencyRecord("Java", artifactId, xmlValue(block, "version") || "managed", file.name, usage, "ok", groupId));
  });
  return dependencies;
}

function dependencyRecord(ecosystem, name, version, source, usage, status = "ok", groupId = "") {
  const used = isDependencyUsed(name, ecosystem, usage, groupId);
  return {
    ecosystem,
    name,
    version,
    source,
    status,
    used,
    groupId
  };
}

function collectDependencyUsage(files) {
  const usage = {
    python: new Set(),
    node: new Set(),
    java: new Set()
  };

  files.forEach((file) => {
    if (file.language === "Python") {
      for (const match of file.text.matchAll(/^\s*(?:from|import)\s+([A-Za-z_][\w.]*)/gm)) {
        usage.python.add(match[1].split(".")[0].toLowerCase());
      }
    }
    if (file.language === "JavaScript" || file.language === "TypeScript") {
      for (const match of file.text.matchAll(/(?:from\s+["']([^"']+)["']|require\(\s*["']([^"']+)["']\s*\))/g)) {
        const name = normalizeNodePackage(match[1] || match[2]);
        if (name) usage.node.add(name.toLowerCase());
      }
    }
    if (file.language === "Java" || file.language === "Kotlin") {
      for (const match of file.text.matchAll(/^\s*import\s+([A-Za-z0-9_.]+);/gm)) {
        usage.java.add(match[1].toLowerCase());
      }
    }
  });

  return usage;
}

function isDependencyUsed(name, ecosystem, usage, groupId) {
  const normalized = name.toLowerCase();
  if (ecosystem.startsWith("Python")) {
    const importName = normalized.replaceAll("-", "_");
    return usage.python.has(importName) || usage.python.has(normalized);
  }
  if (ecosystem.startsWith("Node")) {
    return usage.node.has(normalized);
  }
  if (ecosystem === "Java") {
    const candidates = [normalized, groupId.toLowerCase(), `${groupId}.${name}`.toLowerCase()]
      .filter(Boolean)
      .map((candidate) => candidate.replaceAll("-", "."));
    return [...usage.java].some((importPath) => candidates.some((candidate) => importPath.includes(candidate.replaceAll("-", "."))));
  }
  return false;
}

function detectQualityAlerts(files, dependencies) {
  const alerts = [];

  files.forEach((file) => {
    if (file.total >= 800) {
      alerts.push({
        severity: "danger",
        title: "Refactor needed",
        copy: `${file.name} has ${formatNumber(file.total)} lines. Split responsibilities before it becomes hard to maintain.`
      });
    } else if (file.total >= 300) {
      alerts.push({
        severity: "warn",
        title: "Large file warning",
        copy: `${file.name} has ${formatNumber(file.total)} lines. Consider smaller modules.`
      });
    }
  });

  const duplicates = files.reduce((map, file) => {
    if (file.hash && file.total > 0) {
      if (!map[file.hash]) map[file.hash] = [];
      map[file.hash].push(file.name);
    }
    return map;
  }, {});

  Object.values(duplicates)
    .filter((group) => group.length > 1)
    .forEach((group) => {
      alerts.push({
        severity: "danger",
        title: "Duplicate files detected",
        copy: group.join(", ")
      });
    });

  dependencies
    .filter((dependency) => !dependency.used && dependency.status !== "error" && !dependency.ecosystem.endsWith("dev"))
    .forEach((dependency) => {
      alerts.push({
        severity: "warn",
        title: "Possibly unused dependency",
        copy: `${dependency.name} is listed in ${dependency.source}, but no matching import was found.`
      });
    });

  return alerts;
}

function renderDependencies(dependencies) {
  if (!dependencies.length) {
    dependencyList.innerHTML = `
      <div class="empty-state compact">
        <strong>No manifests scanned.</strong>
        <span>Add requirements.txt, package.json, or pom.xml.</span>
      </div>
    `;
    return;
  }

  dependencyList.innerHTML = dependencies
    .map((dependency) => {
      const statusLabel = dependency.status === "error" ? "Parse issue" : dependency.used ? "Used" : "Unused?";
      const statusClass = dependency.status === "error" ? "danger" : dependency.used ? "" : "warn";
      return `
        <div class="dependency-row">
          <div class="dependency-top">
            <span class="dependency-name">${escapeHtml(dependency.name)}</span>
            <span class="tag ${statusClass}">${statusLabel}</span>
          </div>
          <div class="dependency-meta">${escapeHtml(dependency.ecosystem)} · ${escapeHtml(dependency.version)} · ${escapeHtml(dependency.source)}</div>
        </div>
      `;
    })
    .join("");
}

function renderQualityAlerts(alerts) {
  if (!alerts.length) {
    qualityList.innerHTML = `
      <div class="empty-state compact">
        <strong>No warnings yet.</strong>
        <span>Large files, refactor warnings, duplicates, and unused dependencies appear here.</span>
      </div>
    `;
    return;
  }

  qualityList.innerHTML = alerts
    .map(
      (alert) => `
        <div class="quality-row">
          <div class="quality-top">
            <span class="quality-title">${escapeHtml(alert.title)}</span>
            <span class="tag ${alert.severity === "danger" ? "danger" : "warn"}">${alert.severity === "danger" ? "High" : "Check"}</span>
          </div>
          <div class="quality-copy">${escapeHtml(alert.copy)}</div>
        </div>
      `
    )
    .join("");
}

function buildTreeOutput(paths) {
  if (!paths.length) return "project/";
  const root = {};
  paths
    .map((path) => path.split("/").filter(Boolean))
    .sort((a, b) => a.join("/").localeCompare(b.join("/")))
    .forEach((parts) => {
      let node = root;
      parts.forEach((part) => {
        if (!node[part]) node[part] = {};
        node = node[part];
      });
    });

  const lines = ["project/"];
  appendTreeLines(root, "", lines);
  return lines.join("\n");
}

function appendTreeLines(node, prefix, lines) {
  const entries = Object.keys(node).sort((a, b) => {
    const aIsDir = Object.keys(node[a]).length > 0;
    const bIsDir = Object.keys(node[b]).length > 0;
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.localeCompare(b);
  });

  entries.forEach((entry, index) => {
    const isLast = index === entries.length - 1;
    const children = node[entry];
    const isDir = Object.keys(children).length > 0;
    lines.push(`${prefix}${isLast ? "`-- " : "|-- "}${entry}${isDir ? "/" : ""}`);
    if (isDir) appendTreeLines(children, `${prefix}${isLast ? "    " : "|   "}`, lines);
  });
}

function renderLanguageList(languages) {
  languageList.innerHTML = "";
  if (!languages.length) return;

  languages.forEach((language, index) => {
    const color = chartColors[index % chartColors.length];
    const row = document.createElement("div");
    row.className = "language-row";
    row.innerHTML = `
      <div class="language-label"><span class="swatch" style="background:${color}"></span><span>${escapeHtml(language.name)}</span></div>
      <div class="bar"><span style="width:${language.percent.toFixed(2)}%; background:${color}"></span></div>
      <div class="percent">${language.percent.toFixed(1)}%</div>
    `;
    languageList.append(row);
  });
}

function drawChart(languages) {
  const ctx = languageChart.getContext("2d");
  const width = languageChart.width;
  const height = languageChart.height;
  ctx.clearRect(0, 0, width, height);
  chartEmpty.classList.toggle("is-hidden", languages.length > 0);
  if (!languages.length) return;

  const total = languages.reduce((sum, language) => sum + language.lines, 0);
  let start = -Math.PI / 2;
  const center = width / 2;
  const radius = width * 0.38;

  languages.forEach((language, index) => {
    const angle = (language.lines / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = chartColors[index % chartColors.length];
    ctx.fill();
    start += angle;
  });

  ctx.beginPath();
  ctx.arc(center, center, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#1f2933";
  ctx.textAlign = "center";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillText(`${languages.length}`, center, center - 4);
  ctx.fillStyle = "#687386";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText("languages", center, center + 18);
}

function renderFileTable(results) {
  if (!results.length) {
    fileTable.innerHTML = `
      <div class="empty-state">
        <strong>Ready when you are.</strong>
        <span>Choose a folder, drop code files here, or load the sample dataset.</span>
      </div>
    `;
    return;
  }

  const rows = results
    .sort((a, b) => b.total - a.total)
    .map(
      (file) => `
        <div class="file-row">
          <div class="file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</div>
          <div><span class="pill">${escapeHtml(file.language)}</span></div>
          <div class="number">${formatNumber(file.total)}</div>
          <div class="number">${formatNumber(file.code)}</div>
          <div class="number">${formatNumber(file.comments)}</div>
          <div class="number">${formatNumber(file.blanks)}</div>
        </div>
      `
    )
    .join("");

  fileTable.innerHTML = `
    <div class="file-row header">
      <div>File</div>
      <div>Language</div>
      <div class="number">LOC</div>
      <div class="number">Code</div>
      <div class="number">Comments</div>
      <div class="number">Blank</div>
    </div>
    ${rows}
  `;
}

function formatNumber(number) {
  return new Intl.NumberFormat("en-IN").format(number);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

renderDashboard([]);
