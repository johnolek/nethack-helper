#!/usr/bin/env python3
"""Check the Sources lines in the site against the source and the wiki dump, and write
site/data/sources.js with the line number each one points at."""
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "nethack-git")
WIKI = os.path.join(ROOT, "nethackwiki_current.xml")
SITE = os.path.join(ROOT, "site")
HAND_WRITTEN = ["pages/guide-basics.js", "pages/guide-survival.js", "pages/guide-dungeon.js", "pages/guide-monsters.js", "pages/guide-items.js", "pages/commands.js", "pages/identify.js", "pages/items.js",
                "pages/roles.js", "data/notes.js", "data/monster-notes.js",
                "js/core.js", "js/items.js", "js/discoveries.js", "js/monsters.js", "js/roles.js", "js/runs.js", "js/home.js", "js/app.js"]
CODE_DIRS = ("src/", "include/", "dat/", "doc/", "win/", "util/", "sys/")
SEPARATOR = " · "

# The objects.h macro for classes whose names repeat in other classes
OBJECT_MACRO = {"ring": "RING(", "potion": "POTION(", "scroll": "SCROLL(", "wand": "WAND(",
                "spellbook": "SPELL(", "amulet": "AMULET("}
WIKI_OBJECT_PREFIX = {"scroll": "Scroll of ", "potion": "Potion of ", "wand": "Wand of ",
                      "ring": "Ring of ", "spellbook": "Spellbook of "}


def git(*args):
    return subprocess.run(["git", "-C", SRC, *args], capture_output=True, text=True, check=True).stdout.strip()


def repo_url():
    remote = git("remote", "get-url", "origin")
    match = re.match(r"(?:git@|https://)([^:/]+)[:/](.+?)(?:\.git)?$", remote)
    return "https://%s/%s" % (match.group(1), match.group(2))


def wiki_base():
    with open(WIKI, encoding="utf-8") as f:
        for line in f:
            found = re.search(r"<base>(.+?)</base>", line)
            if found:
                return found.group(1).rsplit("/", 1)[0] + "/"


def wiki_titles():
    titles = set()
    with open(WIKI, encoding="utf-8") as f:
        for line in f:
            found = re.search(r"<title>(.*?)</title>", line)
            if found:
                titles.add(html.unescape(found.group(1)))
    return titles


def source_lines(path):
    full = os.path.join(SRC, path)
    if not os.path.isfile(full):
        return None
    with open(full, encoding="utf-8", errors="replace") as f:
        return f.read().split("\n")


def code_line(path, anchor):
    """1-based line of the anchor in the file, or None when it is not there."""
    lines = source_lines(path)
    if lines is None:
        return None
    if anchor.endswith("()"):
        pattern = re.compile(r"^%s\(" % re.escape(anchor[:-2]))
        hits = [i for i, text in enumerate(lines) if pattern.match(text)]
    else:
        hits = [i for i, text in enumerate(lines) if anchor in text]
    return hits[0] + 1 if hits else None


def references(text):
    found = re.findall(r'<p class="src">(.*?)</p>', text, re.S)
    found += re.findall(r"\bsrc: '((?:[^'\\]|\\.)*)'", text)
    found += re.findall(r"NH\.sources\('((?:[^'\\]|\\.)*)'\)", text)
    for line in found:
        for ref in html.unescape(line.replace("\\'", "'")).split(SEPARATOR):
            yield ref.strip()


def code_lines(refs):
    lines = {}
    for ref in refs:
        path, _, anchor = ref.partition(" ")
        if ref.startswith(CODE_DIRS) and anchor and code_line(path, anchor):
            lines[ref] = code_line(path, anchor)
    return lines


def misses(refs, titles):
    out = []
    for ref in sorted(refs):
        path, _, anchor = ref.partition(" ")
        if not ref.startswith(CODE_DIRS):
            if ref.split("#")[0] not in titles:
                out.append("no such wiki page: " + ref)
        elif source_lines(path) is None:
            out.append("no such file: " + ref)
        elif anchor and code_line(path, anchor) is None:
            out.append("not found in the source: " + ref)
    return out


def generated(fname, var):
    with open(os.path.join(SITE, "data", fname), encoding="utf-8") as f:
        text = f.read()
    body = text.split("NH.%s = [" % var, 1)[1].rsplit("];", 1)[0]
    return json.loads("[" + body + "]")


def wiki_title(name, titles):
    title = name[0].upper() + name[1:]
    return title if title in titles else None


def monster_sources(titles):
    lines = source_lines("include/monsters.h")
    out = {}
    for m in generated("monsters.js", "monsters"):
        hit = [i for i, text in enumerate(lines) if '"%s"' % m["name"] in text and "MON(" in text]
        entry = {}
        if hit:
            entry["line"] = hit[0] + 1
        title = wiki_title(m["name"], titles)
        if title:
            entry["wiki"] = title
        out[m["id"]] = entry
    return out


def object_sources(titles):
    lines = source_lines("include/objects.h")
    out = {}
    for o in generated("objects.js", "objects"):
        if not o["name"]:
            continue
        key = o["cls"] + "/" + o["name"]
        entry = {}
        needle = OBJECT_MACRO.get(o["cls"], "(") + '"%s"' % o["name"]
        hit = [i for i, text in enumerate(lines) if needle in text]
        if not hit:
            hit = [i for i, text in enumerate(lines) if '"%s"' % o["name"] in text]
        if len(hit) == 1:
            entry["line"] = hit[0] + 1
        title = wiki_title(WIKI_OBJECT_PREFIX.get(o["cls"], "") + o["name"], titles)
        if title:
            entry["wiki"] = title
        out[key] = entry
    return out


def main():
    titles = wiki_titles()
    refs = set()
    for rel in HAND_WRITTEN:
        with open(os.path.join(SITE, rel), encoding="utf-8") as f:
            refs.update(references(f.read()))
    failed = misses(refs, titles)
    if failed:
        print("\n".join(failed), file=sys.stderr)
        sys.exit(1)
    index = dict(repo=repo_url(), commit=git("rev-parse", "HEAD"), wiki=wiki_base(), code=code_lines(refs),
                 monsters=monster_sources(titles), objects=object_sources(titles))
    with open(os.path.join(SITE, "data", "sources.js"), "w", encoding="utf-8") as f:
        f.write("/* GENERATED by tools/build_sources.py - do not edit by hand. */\n")
        f.write("window.NH = window.NH || {};\n")
        f.write("NH.sourceIndex = %s;\n" % json.dumps(index, ensure_ascii=False, separators=(",", ":")))
    print("references", len(refs))


if __name__ == "__main__":
    main()
