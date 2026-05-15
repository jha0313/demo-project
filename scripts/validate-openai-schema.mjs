#!/usr/bin/env node
// AnalysisResult TypeScript 타입과 SYSTEM_PROMPT JSON 예시가 같은 키 집합을 갖는지 검증.
// 한계: type alias(`type Foo = { ... }`)만 추적 가능. interface/generic/union 비지원.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(resolve(here, "../lib/openai.ts"), "utf8");

function matchBraces(text, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error(`매칭되는 닫는 중괄호를 찾을 수 없음 (idx=${openIdx})`);
}

function splitTopLevelMembers(body) {
  const out = [];
  let buf = "";
  let depth = 0;
  for (const c of body) {
    if (c === "{") depth++;
    else if (c === "}") depth--;
    if (depth === 0 && (c === ";" || c === "\n")) {
      if (buf.trim()) out.push(buf.trim());
      buf = "";
    } else {
      buf += c;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

function buildTypeRegistry(text) {
  const registry = {};
  const re = /type\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*\{/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const name = m[1];
    const openIdx = m.index + m[0].length - 1;
    const closeIdx = matchBraces(text, openIdx);
    const body = text.slice(openIdx + 1, closeIdx);
    const keys = new Set();
    const keyRe = /([A-Za-z_][A-Za-z0-9_]*)\s*\??\s*:/g;
    let k;
    while ((k = keyRe.exec(body)) !== null) keys.add(k[1]);
    registry[name] = keys;
  }
  return registry;
}

function extractFromType(typeRegistry) {
  const head = src.match(/type\s+AnalysisResult\s*=\s*\{/);
  if (!head) throw new Error("AnalysisResult 타입 정의를 찾을 수 없음");
  const openIdx = head.index + head[0].length - 1;
  const closeIdx = matchBraces(src, openIdx);
  const body = src.slice(openIdx + 1, closeIdx);

  const top = new Set();
  const nested = {};
  for (const member of splitTopLevelMembers(body)) {
    const km = member.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\??\s*:\s*([\s\S]+)$/);
    if (!km) continue;
    const key = km[1];
    const typePart = km[2].trim();
    top.add(key);

    if (typePart.startsWith("{")) {
      const close = matchBraces(typePart, 0);
      const innerBody = typePart.slice(1, close);
      const innerKeys = new Set();
      const keyRe = /([A-Za-z_][A-Za-z0-9_]*)\s*\??\s*:/g;
      let k;
      while ((k = keyRe.exec(innerBody)) !== null) innerKeys.add(k[1]);
      nested[key] = innerKeys;
      continue;
    }

    const refMatch = typePart.match(/^(?:Array<\s*)?([A-Za-z_][A-Za-z0-9_]*)/);
    if (refMatch && typeRegistry[refMatch[1]]) {
      nested[key] = typeRegistry[refMatch[1]];
    }
  }
  return { top, nested };
}

function extractFromPrompt() {
  const head = src.match(/const\s+SYSTEM_PROMPT\s*=\s*`/);
  if (!head) throw new Error("SYSTEM_PROMPT 정의를 찾을 수 없음");
  const tickStart = head.index + head[0].length - 1;
  const tickEnd = src.indexOf("`", tickStart + 1);
  if (tickEnd === -1) throw new Error("SYSTEM_PROMPT의 닫는 백틱을 찾을 수 없음");
  const body = src.slice(tickStart + 1, tickEnd);

  const firstBrace = body.indexOf("{");
  if (firstBrace === -1) throw new Error("SYSTEM_PROMPT 안 JSON 블록을 찾을 수 없음");
  const lastBrace = matchBraces(body, firstBrace);
  const jsonText = body.slice(firstBrace, lastBrace + 1);

  let obj;
  try {
    obj = JSON.parse(jsonText);
  } catch (e) {
    throw new Error(`SYSTEM_PROMPT JSON 파싱 실패: ${e.message}`);
  }

  const top = new Set(Object.keys(obj));
  const nested = {};
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v) && v.length && typeof v[0] === "object" && v[0] !== null) {
      nested[k] = new Set(Object.keys(v[0]));
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      nested[k] = new Set(Object.keys(v));
    }
  }
  return { top, nested };
}

function diff(a, b) {
  return {
    onlyA: [...a].filter((x) => !b.has(x)),
    onlyB: [...b].filter((x) => !a.has(x)),
  };
}

const registry = buildTypeRegistry(src);
const ts = extractFromType(registry);
const pr = extractFromPrompt();

const errors = [];
const topDiff = diff(ts.top, pr.top);
if (topDiff.onlyA.length) errors.push(`TS 타입에만 있는 최상위 키: ${topDiff.onlyA.join(", ")}`);
if (topDiff.onlyB.length) errors.push(`SYSTEM_PROMPT JSON에만 있는 최상위 키: ${topDiff.onlyB.join(", ")}`);

for (const k of [...ts.top].filter((x) => pr.top.has(x))) {
  const tn = ts.nested[k];
  const pn = pr.nested[k];
  if (tn && pn) {
    const d = diff(tn, pn);
    if (d.onlyA.length) errors.push(`TS 타입 ${k}.{} 에만 있는 키: ${d.onlyA.join(", ")}`);
    if (d.onlyB.length) errors.push(`SYSTEM_PROMPT JSON ${k}.{} 에만 있는 키: ${d.onlyB.join(", ")}`);
  } else if (tn && !pn) {
    errors.push(`TS 타입 ${k} 는 객체인데 SYSTEM_PROMPT JSON ${k} 는 객체가 아님`);
  } else if (!tn && pn) {
    errors.push(`SYSTEM_PROMPT JSON ${k} 는 객체인데 TS 타입 ${k} 는 객체가 아님`);
  }
}

if (errors.length) {
  console.error("[validate-openai-schema] 스키마 불일치 감지:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("[validate-openai-schema] OK — AnalysisResult ↔ SYSTEM_PROMPT 동기화 확인됨");
