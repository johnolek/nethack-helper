// Cuts out the piece of a NetHack source file that a Sources reference points at

/** An anchor ending in () is a function, found where its definition starts a line. Any other is a piece of the line's text. */
export function lineHasAnchor(line: string, anchor: string): boolean {
  if (anchor.endsWith("()")) return line.startsWith(anchor.slice(0, -1));
  return line.includes(anchor);
}

/**
 * The code a reference covers, without comments or whitespace.
 * @param text the whole file
 * @param path
 * @param anchor what follows the path in the reference, empty for the whole file
 * @return null when the anchor is not in the file
 */
export function citedCode(text: string, path: string, anchor: string): string | null {
  const piece = citedText(text, path, anchor);
  if (piece === null) return null;
  const code = withoutComments(piece, path);
  return code.replace(/\s+/g, " ").trim();
}

function citedText(text: string, path: string, anchor: string): string | null {
  if (!anchor) return text;
  const lines = text.split("\n");
  const index = lines.findIndex((line) => lineHasAnchor(line, anchor));
  if (index === -1) return null;
  if (path.endsWith(".lua")) return text;
  if (path.endsWith(".mn")) return section(lines, index);
  if (!isC(path)) return paragraph(lines, index);
  const block = lines.slice(index, codeEnd(lines, index, anchor) + 1);
  return block.join("\n");
}

/** The Guidebook section around the line, from one .hn heading macro to the next */
function section(lines: string[], index: number): string {
  let start = index;
  while (start > 0 && !lines[start].startsWith(".hn")) start--;
  let end = index + 1;
  while (end < lines.length && !lines[end].startsWith(".hn")) end++;
  return lines.slice(start, end).join("\n");
}

function paragraph(lines: string[], index: number): string {
  let start = index;
  while (start > 0 && lines[start - 1].trim() !== "") start--;
  let end = index + 1;
  while (end < lines.length && lines[end].trim() !== "") end++;
  return lines.slice(start, end).join("\n");
}

function isC(path: string): boolean {
  return path.endsWith(".c") || path.endsWith(".h");
}

function codeEnd(lines: string[], index: number, anchor: string): number {
  if (anchor.endsWith("()")) return functionEnd(lines, index);
  if (lines[index].startsWith("#")) return macroEnd(lines, index);
  return statementEnd(lines, index);
}

/** A function's closing brace is the first line from its name that starts with } */
function functionEnd(lines: string[], index: number): number {
  let end = index;
  while (end < lines.length - 1 && !lines[end].startsWith("}")) end++;
  return end;
}

/** The last line of the statement that starts on the line, and of the block or initializer it opens */
function statementEnd(lines: string[], index: number): number {
  // A table entry such as NHOPTB(...) ends at its closing parenthesis. An if (...) goes on to its body.
  const opensControl = /^\s*(?:}\s*)?(?:else\s+)?(?:if|while|for|switch)\b/.test(lines[index]);
  const statementEnding = opensControl ? /[;,}]$/ : /[;,})]$/;
  let depth = 0;
  for (let end = index; end < lines.length; end++) {
    const code = statementCode(lines[end], end === index);
    depth += count(code, /[({[]/g) - count(code, /[)}\]]/g);
    if (depth <= 0 && statementEnding.test(code)) return end;
  }
  return lines.length - 1;
}

/** The line without comments, and on the statement's first line without a } that closes the code before it */
function statementCode(line: string, isFirstLine: boolean): string {
  const code = withoutCComments(line).trimEnd();
  return isFirstLine ? code.replace(/^\s*}/, "") : code;
}

function count(text: string, pattern: RegExp): number {
  const matches = text.match(pattern);
  return matches === null ? 0 : matches.length;
}

function macroEnd(lines: string[], index: number): number {
  let end = index;
  while (end < lines.length - 1 && lines[end].endsWith("\\")) end++;
  return end;
}

// Upstream rewrites the version comment at the top of every file it touches
function withoutComments(text: string, path: string): string {
  if (isC(path)) return withoutCComments(text);
  if (path.endsWith(".lua")) return text.replace(/--\[\[[\s\S]*?\]\]/g, "").replace(/--.*$/gm, "");
  if (path.endsWith(".mn")) return text.replace(/^\.\\".*$/gm, "");
  return text;
}

function withoutCComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}
