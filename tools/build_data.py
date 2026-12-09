#!/usr/bin/env python3
"""Generate site/data/objects.js and site/data/monsters.js from NetHack source.

Usage:  python3 tools/build_data.py [path/to/nethack-git]

Reads include/objects.h, include/monsters.h, include/defsym.h,
include/artilist.h, src/role.c, src/u_init.c, src/attrib.c, dat/data.base and
win/share/{monsters,objects}.txt (tile numbers) and writes
plain <script>-loadable JS files (no fetch needed, so the site works from
file://).  Only the standard library is used.
"""
import json, os, re, subprocess, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "nethack-git")
OUT = os.path.join(ROOT, "site", "data")


def read(rel):
    with open(os.path.join(SRC, rel), encoding="utf-8", errors="replace") as f:
        return f.read()


def strip_comments(text):
    return re.sub(r"/\*.*?\*/", " ", text, flags=re.S)


def preprocess(text):
    """Drop comments, '#if 0' blocks and preprocessor lines.
    Returns (body, macros) where macros maps NAME -> [param names]."""
    text = strip_comments(text)
    lines = text.split("\n")
    out, macros = [], {}
    skip_depth = 0          # >0 while inside '#if 0'
    stack = []              # True for '#if 0' frames
    i = 0
    while i < len(lines):
        line = lines[i]
        s = line.strip()
        if s.startswith("#"):
            full = s
            while full.endswith("\\") and i + 1 < len(lines):
                i += 1
                full = full[:-1] + " " + lines[i].strip()
            d = full[1:].strip()
            if re.match(r"if\s+0\b", d):
                stack.append(True); skip_depth += 1
            elif re.match(r"(if|ifdef|ifndef)\b", d):
                stack.append(False)
            elif d.startswith("endif"):
                if stack and stack.pop():
                    skip_depth -= 1
            elif d.startswith("define") and not skip_depth:
                m = re.match(r"define\s+(\w+)\(([^)]*)\)", d)
                if m:
                    macros[m.group(1)] = [p.strip() for p in m.group(2).split(",")]
                else:
                    m = re.match(r"define\s+(\w+)\s+(.+)", d)
                    if m:
                        macros["=" + m.group(1)] = m.group(2).strip()
            i += 1
            continue
        if not skip_depth:
            out.append(line)
        i += 1
    return "\n".join(out), macros


def split_args(s):
    args, depth, cur, instr, esc = [], 0, [], False, False
    for ch in s:
        if instr:
            cur.append(ch)
            if esc: esc = False
            elif ch == "\\": esc = True
            elif ch == '"': instr = False
            continue
        if ch == '"':
            instr = True; cur.append(ch)
        elif ch in "([{":
            depth += 1; cur.append(ch)
        elif ch in ")]}":
            depth -= 1; cur.append(ch)
        elif ch == "," and depth == 0:
            args.append("".join(cur).strip()); cur = []
        else:
            cur.append(ch)
    last = "".join(cur).strip()
    if last:
        args.append(last)
    return args


def find_calls(text, names):
    """Yield (name, [args]) for top-level NAME(...) invocations."""
    pat = re.compile(r"\b(" + "|".join(sorted(names, key=len, reverse=True)) + r")\s*\(")
    pos = 0
    while True:
        m = pat.search(text, pos)
        if not m:
            return
        start = m.end()
        depth, i, instr = 1, start, False
        while depth and i < len(text):
            ch = text[i]
            if instr:
                if ch == "\\": i += 1
                elif ch == '"': instr = False
            elif ch == '"': instr = True
            elif ch == "(": depth += 1
            elif ch == ")": depth -= 1
            i += 1
        yield m.group(1), split_args(text[start:i - 1])
        pos = i


def cstr(tok):
    tok = tok.strip()
    if tok in ("NoDes", "(char *) 0", "0"):
        return None
    parts = re.findall(r'"((?:[^"\\]|\\.)*)"', tok)
    return "".join(parts) if parts else None


def num(tok):
    tok = tok.strip()
    try:
        return int(tok, 0)
    except ValueError:
        try:
            return int(eval(tok, {"__builtins__": {}}, {}))
        except Exception:
            return tok


def inner(tok, name):
    """Args of NAME(...) wrapper token."""
    tok = tok.strip()
    m = re.match(r"\(?\s*" + name + r"\s*\((.*)\)\s*\)?$", tok, flags=re.S)
    return split_args(m.group(1)) if m else None


def nice(tok):
    return tok.strip().lower().replace("clr_", "").replace("hi_", "").replace("_", " ")


# ---------------------------------------------------------------- objects --
CLASS_OF = {
    "WEAPON": "weapon", "PROJECTILE": "weapon", "BOW": "weapon",
    "ARMOR": "armor", "HELM": "armor", "CLOAK": "armor", "SHIELD": "armor",
    "GLOVES": "armor", "BOOTS": "armor", "DRGN_ARMR": "armor",
    "RING": "ring", "AMULET": "amulet", "TOOL": "tool", "CONTAINER": "tool", "EYEWEAR": "tool",
    "WEPTOOL": "tool", "FOOD": "food", "POTION": "potion", "SCROLL": "scroll",
    "XTRA_SCROLL_LABEL": "scroll", "SPELL": "spellbook", "WAND": "wand",
    "COIN": "coin", "GEM": "gem", "ROCK": "gem",
}
SYM_CLASS = {
    "WEAPON_CLASS": "weapon", "ARMOR_CLASS": "armor", "RING_CLASS": "ring",
    "AMULET_CLASS": "amulet", "TOOL_CLASS": "tool", "FOOD_CLASS": "food",
    "POTION_CLASS": "potion", "SCROLL_CLASS": "scroll", "SPBOOK_CLASS": "spellbook",
    "WAND_CLASS": "wand", "COIN_CLASS": "coin", "GEM_CLASS": "gem",
    "ROCK_CLASS": "rock", "BALL_CLASS": "ball", "CHAIN_CLASS": "chain",
    "VENOM_CLASS": "venom", "ILLOBJ_CLASS": "strange",
}
SLOT = {"HELM": "helmet", "CLOAK": "cloak", "SHIELD": "shield", "GLOVES": "gloves",
        "BOOTS": "boots", "DRGN_ARMR": "body",
        "ARM_SUIT": "body", "ARM_SHIELD": "shield", "ARM_HELM": "helmet",
        "ARM_GLOVES": "gloves", "ARM_BOOTS": "boots", "ARM_CLOAK": "cloak",
        "ARM_SHIRT": "shirt"}
# armor sub-ranges whose appearances are shuffled among themselves (o_init.c)
ARMOR_SHUFFLE = [("HELMET", "HELM_OF_TELEPATHY"), ("LEATHER_GLOVES", "GAUNTLETS_OF_DEXTERITY"),
                 ("CLOAK_OF_PROTECTION", "CLOAK_OF_DISPLACEMENT"), ("SPEED_BOOTS", "LEVITATION_BOOTS")]


def build_objects():
    body, macros = preprocess(read("include/objects.h"))
    names = set(CLASS_OF) | {"OBJECT"}
    objs = []
    for macro, args in find_calls(body, names):
        if macro == "OBJECT":
            ob = inner(args[0], "OBJ")
            bits = inner(args[1], "BITS")
            if ob is None or bits is None:
                continue
            cls = SYM_CLASS.get(args[3].strip(), args[3].strip())
            o = dict(name=cstr(ob[0]), desc=cstr(ob[1]), cls=cls, kn=num(bits[0]),
                     merge=num(bits[1]), magic=num(bits[4]), unique=num(bits[6]),
                     nowish=num(bits[7]), mat=nice(bits[12]),
                     power=args[2].strip(), prob=num(args[4]), delay=num(args[5]),
                     wt=num(args[6]), cost=num(args[7]), sdam=num(args[8]), ldam=num(args[9]),
                     nutr=num(args[12]), color=nice(args[13]), sn=args[14].strip())
            o["power"] = None if o["power"] == "0" else nice(o["power"])
            if cls in ("strange",) or o["name"] is None and o["desc"] is None:
                continue
            objs.append(o)
            continue
        if macro == "XTRA_SCROLL_LABEL":
            objs.append(dict(name=None, desc=cstr(args[0]), cls="scroll", prob=0, cost=100,
                             wt=5, magic=1, sn=args[1].strip(), extra_label=1))
            continue
        p = dict(zip(macros[macro], args))
        g = lambda k, d=None: p.get(k, d)
        o = dict(cls=CLASS_OF[macro], sn=(g("sn") or g("snam")).strip())
        o["name"] = cstr(p["name"])
        if macro == "WEAPON":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), merge=num(p["mg"]), big=num(p["bi"]),
                     prob=num(p["prob"]), wt=num(p["wt"]), cost=num(p["cost"]), sdam=num(p["sdam"]),
                     ldam=num(p["ldam"]), hit=num(p["hitbon"]), dmgtype=nice(p["typ"]),
                     skill=nice(p["sub"]).replace("p ", "", 1), mat=nice(p["metal"]))
        elif macro == "PROJECTILE":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), merge=1, prob=num(p["prob"]), wt=num(p["wt"]),
                     cost=num(p["cost"]), sdam=num(p["sdam"]), ldam=num(p["ldam"]), hit=num(p["hitbon"]),
                     dmgtype="pierce", skill=nice(p["sub"]).replace("-p ", "", 1).replace("p ", "", 1),
                     mat=nice(p["metal"]), launcher=1)
        elif macro == "BOW":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), prob=num(p["prob"]), wt=num(p["wt"]),
                     cost=num(p["cost"]), sdam=2, ldam=2, hit=num(p["hitbon"]),
                     skill=nice(p["sub"]).replace("p ", "", 1), mat=nice(p["metal"]))
        elif CLASS_OF[macro] == "armor":
            if macro == "DRGN_ARMR":
                o.update(desc=None, kn=1, magic=num(p["mgc"]), power=p["power"].strip(), prob=0,
                         delay=5, wt=40, cost=num(p["cost"]), ac=10 - num(p["ac"]), mc=0,
                         slot="body", mat="dragon hide")
            else:
                o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), magic=num(p["mgc"]),
                         power=(g("power") or g("pow")).strip(), prob=num(p["prob"]),
                         delay=num(p["delay"]), wt=num(p["wt"]), cost=num(p["cost"]),
                         # The ARMOR() macro stores 10 - ac as the armor bonus
                         ac=10 - num(p["ac"]), mc=num(p["can"]),
                         slot=SLOT.get(macro) or SLOT.get(p["sub"].strip(), p["sub"].strip()),
                         mat=nice(p["metal"]))
        elif macro == "RING":
            o.update(desc=cstr(p["stone"]), kn=0, power=p["power"].strip(), cost=num(p["cost"]),
                     magic=num(p["mgc"]), charged=num(p["spec"]), mohs=num(p["mohs"]),
                     mat=nice(p["metal"]), wt=3, prob=1)
        elif macro == "AMULET":
            o.update(desc=cstr(p["desc"]), kn=0, power=p["power"].strip(), prob=num(p["prob"]),
                     wt=20, cost=150, magic=1, mat="iron")
        elif macro in ("TOOL", "CONTAINER"):
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), merge=num(g("mrg", "0")), magic=num(p["mgc"]),
                     charged=num(p["chg"]), prob=num(p["prob"]), wt=num(p["wt"]), cost=num(p["cost"]),
                     mat=nice(p["mat"]), container=int(macro == "CONTAINER"))
        elif macro == "EYEWEAR":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), merge=0, magic=0, charged=0,
                     prob=num(p["prob"]), wt=num(p["wt"]), cost=num(p["cost"]), mat=nice(p["mat"]),
                     eyewear=1)
        elif macro == "WEPTOOL":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), magic=num(p["mgc"]), big=num(p["bi"]),
                     prob=num(p["prob"]), wt=num(p["wt"]), cost=num(p["cost"]), sdam=num(p["sdam"]),
                     ldam=num(p["ldam"]), hit=num(p["hitbon"]),
                     skill=nice(p["sub"]).replace("p ", "", 1), mat=nice(p["mat"]), weptool=1)
            if not isinstance(o["hit"], int):   # source passes a strike mode here
                o["dmgtype"], o["hit"] = nice(o["hit"]), 0
        elif macro == "FOOD":
            nut = num(p["nutrition"])
            o.update(desc=None, kn=1, prob=num(p["prob"]), delay=num(p["delay"]), wt=num(p["wt"]),
                     nutr=nut, cost=nut // 20 + 5, mat=nice(p["tin"]))
        elif macro == "POTION":
            o.update(desc=cstr(p["desc"]), kn=0, magic=num(p["mgc"]), power=p["power"].strip(),
                     prob=num(p["prob"]), cost=num(p["cost"]), wt=20)
        elif macro == "SCROLL":
            o.update(desc=cstr(p["text"]), kn=0, magic=num(p["mgc"]), prob=num(p["prob"]),
                     cost=num(p["cost"]), wt=5)
        elif macro == "SPELL":
            lvl = num(p["level"])
            o.update(desc=cstr(p["desc"]), kn=0, school=nice(p["sub"]).replace("p ", "", 1).replace(" spell", ""),
                     prob=num(p["prob"]), delay=num(p["delay"]), level=lvl, magic=num(p["mgc"]),
                     dir=nice(p["dir"]), cost=lvl * 100, wt=50)
        elif macro == "WAND":
            o.update(desc=cstr(p["typ"]), kn=0, prob=num(p["prob"]), cost=num(p["cost"]),
                     magic=num(p["mgc"]), dir=nice(p["dir"]), mat=nice(p["metal"]), wt=7)
            if o["name"] is None:
                o["extra_label"] = 1
        elif macro == "COIN":
            o.update(desc=None, kn=1, prob=num(p["prob"]), cost=num(p["worth"]), wt=1)
        elif macro == "GEM":
            o.update(desc=cstr(p["desc"]), kn=0, prob=num(p["prob"]), wt=num(p["wt"]), cost=num(p["gval"]),
                     mohs=num(p["mohs"]), mat=nice(p["glass"]), color=nice(p["color"]))
        elif macro == "ROCK":
            o.update(desc=cstr(p["desc"]), kn=num(p["kn"]), prob=num(p["prob"]), wt=num(p["wt"]),
                     cost=num(p["gval"]), magic=num(p["mgc"]), mohs=num(p["mohs"]), mat=nice(p["glass"]))
        if "power" in o and o["power"] in ("0",):
            o["power"] = None
        elif o.get("power"):
            o["power"] = nice(o["power"])
        objs.append(o)

    # shuffle groups: which appearances are randomised together
    idx = {o["sn"]: i for i, o in enumerate(objs)}
    for o in objs:
        c = o["cls"]
        if c in ("ring", "wand"):
            o["shuf"] = c
        elif c == "potion" and o["sn"] != "POT_WATER":
            o["shuf"] = c
        elif c in ("amulet", "scroll", "spellbook") and o.get("magic") and not o.get("unique"):
            o["shuf"] = c
    for lo, hi in ARMOR_SHUFFLE:
        for o in objs[idx[lo]: idx[hi] + 1]:
            o["shuf"] = o["slot"]
    for o in objs:
        for k in [k for k, v in o.items() if v is None and k not in ("name", "desc")]:
            del o[k]
        if o.get("skill", "").startswith("-"):
            o["skill"] = o["skill"][1:]
    add_object_tiles(objs)
    return objs


def add_object_tiles(objs):
    """Give each object the index of its tile in a tile2bmp sheet.

    win/share/objects.txt lists one tile per object in objects.h order as
    "(description / name)" or "(name)", after a tile per class for the
    generic glyphs, and with tiles for objects the build leaves out.  The
    generic tiles (2 = weapon ... 13 = gem, after the offset) stand in for
    shuffled looks."""
    tiles = re.findall(r"^# tile (\d+) \((.*?)\)$", read("win/share/objects.txt"), re.M)
    # the sheet has every monster tile first, then the objects
    offset = len(re.findall(r"^# tile \d+ ", read("win/share/monsters.txt"), re.M))
    def parts(s):
        return s.split(" / ", 1) if " / " in s else (None, s)
    j = 0
    for o in objs:
        nm, ds = o.get("name"), o.get("desc")
        while j < len(tiles):
            d, n = parts(tiles[j][1])
            if (nm and n == nm and (d is None or ds is None or d == ds)) or (not nm and ds in (d, n)):
                break
            j += 1
        if j >= len(tiles):
            raise SystemExit("no tile for object %s" % (nm or ds))
        o["tile"] = offset + int(tiles[j][0])
        j += 1


# --------------------------------------------------------------- monsters --
def build_monsters():
    sym = {}
    for _, a in find_calls(strip_comments(read("include/defsym.h")), {"MONSYM"}):
        if len(a) >= 5 and re.match(r"\d+$", a[0].strip()):
            ch = a[1].strip()
            ch = ch[1:-1].replace("\\'", "'")
            sym[a[3].strip()] = (ch, cstr(a[4]))
    body, defs = preprocess(read("include/monsters.h"))
    consts = {"A_NONE": "unaligned", "A_CHAOTIC": -1, "A_NEUTRAL": 0, "A_LAWFUL": 1}
    for k, v in re.findall(r"\b(WT_\w+)\s*=\s*(\d+)", strip_comments(read("include/weight.h"))):
        consts[k] = int(v)
    cnum = lambda t: consts.get(t.strip(), num(t))
    mons = []
    for _, a in find_calls(body, {"MON"}):
        nm = inner(a[0], "NAMS")
        if nm:
            names = [cstr(x) for x in nm]
            name, fem = names[2] or names[0], names[1]
            male = names[0]
        else:
            name, male, fem = cstr(inner(a[0], "NAM")[0]), None, None
        lvl = [cnum(x) for x in inner(a[2], "LVL")]
        gen = a[3].strip().strip("()")
        gflags = [t.strip() for t in gen.split("|")]
        freq = next((int(t) for t in gflags if t.isdigit()), 0)
        attacks = []
        for at in inner(defs.get("=" + a[4].strip(), a[4]), "A"):
            t = inner(at, "ATTK")
            if t:
                attacks.append([t[0].strip()[3:].lower(), t[1].strip()[3:].lower(), num(t[2]), num(t[3])])
        siz = inner(a[5], "SIZ")
        fl = lambda tok, pre: [t.strip()[len(pre):].lower() for t in tok.split("|")
                               if t.strip().startswith(pre)]
        ch, cdesc = sym.get(a[1].strip(), ("?", ""))
        m = dict(name=name, sym=ch, cls=cdesc, level=lvl[0], speed=lvl[1], ac=lvl[2], mr=lvl[3],
                 align=lvl[4] if isinstance(lvl[4], int) else nice(str(lvl[4])),
                 freq=freq, gen=[g[2:].lower() for g in gflags if g.startswith("G_")],
                 atk=attacks, wt=cnum(siz[0]), nutr=cnum(siz[1]), sound=siz[2].strip()[3:].lower(),
                 size=siz[3].strip()[3:].lower(),
                 res=fl(a[6], "MR_"), conveys=fl(a[7], "MR_"),
                 m1=fl(a[8], "M1_"), m2=fl(a[9], "M2_"), m3=fl(a[10], "M3_"),
                 diff=num(a[11]), color=nice(a[12]), id=a[13].strip())
        if male: m["male"] = male
        if fem: m["female"] = fem
        mons.append(m)
    add_tiles(mons)
    return mons


def add_tiles(mons):
    """Give each monster the index of its male tile in a tile2bmp sheet.

    win/share/monsters.txt lists a male and a female tile per monster, in
    monsters.h order, plus tiles for monsters the build leaves out (beholder
    and friends).  Walking both lists in step and skipping those keeps
    same-named monsters (werejackal in both forms) apart.  The female tile
    is always the next one."""
    tiles = re.findall(r"^# tile (\d+) \((.*?),(male|female|nogender)\)",
                       read("win/share/monsters.txt"), re.M)
    j = 0
    for m in mons:
        names = {m["name"], m.get("male")}
        while j < len(tiles) and not (tiles[j][2] == "male" and tiles[j][1] in names):
            j += 1
        if j >= len(tiles):
            raise SystemExit("no tile for monster %s" % m["name"])
        m["tile"] = int(tiles[j][0])
        j += 1


# ------------------------------------------------------------------ roles --
def c_init(text):
    """Parse a C brace initializer into nested lists of token strings."""
    toks = re.findall(r'"(?:[^"\\]|\\.)*"|[{},]|[^{},"\s][^{},"]*', text)
    pos = 0
    def value():
        nonlocal pos
        if toks[pos] == "{":
            pos += 1
            out = []
            while toks[pos] != "}":
                out.append(value())
                if toks[pos] == ",":
                    pos += 1
            pos += 1
            return out
        parts = []
        while toks[pos] not in (",", "}"):
            parts.append(toks[pos]); pos += 1
        return " ".join(p.strip() for p in parts).strip()
    return value()


INTRINSIC = {"HFast": "speed", "HStealth": "stealth", "HSearching": "searching",
             "HPoison_resistance": "poison resistance", "HWarning": "warning",
             "HSleep_resistance": "sleep resistance", "HSee_invisible": "see invisible",
             "HFire_resistance": "fire resistance", "HCold_resistance": "cold resistance",
             "HShock_resistance": "shock resistance", "HTeleport_control": "teleport control",
             "HInfravision": "infravision"}
ROLE_TABLES = {  # role name: (inventory tables, skill table, intrinsics table)
    "Archeologist": (["Archeologist"], "Skill_A", "arc_abil"),
    "Barbarian": (["Barbarian_0", "Barbarian_1"], "Skill_B", "bar_abil"),
    "Caveman": (["Cave_man"], "Skill_C", "cav_abil"),
    "Healer": (["Healer"], "Skill_H", "hea_abil"),
    "Knight": (["Knight"], "Skill_K", "kni_abil"),
    "Monk": (["Monk"], "Skill_Mon", "mon_abil"),
    "Priest": (["Priest"], "Skill_P", "pri_abil"),
    "Ranger": (["Ranger"], "Skill_Ran", "ran_abil"),
    "Rogue": (["Rogue"], "Skill_R", "rog_abil"),
    "Samurai": (["Samurai"], "Skill_S", "sam_abil"),
    "Tourist": (["Tourist"], "Skill_T", "tou_abil"),
    "Valkyrie": (["Valkyrie"], "Skill_V", "val_abil"),
    "Wizard": (["Wizard"], "Skill_W", "wiz_abil"),
}
# The random extras handed out in u_init_role() in src/u_init.c, as
# (item, chance).  Chances are worked out from the order of the rn2() calls.
ROLE_EXTRAS = {
    "Archeologist": [("tin opener", "1 in 10"), ("oil lamp", "9 in 40"), ("magic marker", "27 in 200")],
    "Barbarian": [("oil lamp", "1 in 6")],
    "Healer": [("1001 to 2000 gold", "always"), ("oil lamp", "1 in 25")],
    "Knight": [("intrinsic jumping, like a knight in chess", "always")],
    "Monk": [("a spellbook of healing, protection or confuse monster", "always"),
             ("magic marker", "1 in 4"), ("oil lamp", "3 in 40")],
    "Priest": [("magic marker", "1 in 5"), ("oil lamp", "2 in 25")],
    "Rogue": [("blindfold", "1 in 5")],
    "Samurai": [("blindfold", "1 in 5")],
    "Tourist": [("up to 1000 gold", "always"), ("tin opener", "1 in 25"), ("leash", "about 1 in 26"),
                ("towel", "about 1 in 27"), ("magic marker", "about 1 in 23")],
    "Valkyrie": [("oil lamp", "1 in 6")],
    "Wizard": [("blindfold", "1 in 5")],
}
SKILL_LEVEL = {"P_BASIC": "Basic", "P_SKILLED": "Skilled", "P_EXPERT": "Expert",
               "P_MASTER": "Master", "P_GRAND_MASTER": "Grand Master"}
STAT = {"A_STR": "Str", "A_INT": "Int", "A_WIS": "Wis", "A_DEX": "Dex", "A_CON": "Con", "A_CHA": "Cha"}


def build_roles(objs, mons):
    by_sn = {o.get("sn"): o for o in objs}
    by_pm = {"PM_" + m["id"]: m for m in mons}
    arti = {}
    for _, a in find_calls(strip_comments(read("include/artilist.h")), {"A"}):
        if len(a) > 5 and cstr(a[0]):
            arti["ART_" + a[-1].strip()] = dict(name=cstr(a[0]), base=a[1].strip())
    syms = {}
    for _, a in find_calls(strip_comments(read("include/defsym.h")), {"MONSYM"}):
        if len(a) >= 5:
            syms[a[3].strip()] = (a[1].strip()[1:-1].replace("\\'", "'"), cstr(a[4]))

    def pm(tok):
        m = by_pm.get(tok.strip())
        return m["name"] if m else None

    def obj_name(sn, cls):
        o = by_sn.get(sn)
        if o:
            pre = {"potion": "potion of ", "scroll": "scroll of ", "wand": "wand of ", "ring": "ring of ",
                   "spellbook": "spellbook of "}.get(o["cls"], "")
            return pre + o["name"]
        return {"SCROLL_CLASS": "random scroll", "POTION_CLASS": "random potion", "RING_CLASS": "random ring",
                "WAND_CLASS": "random wand", "SPBOOK_CLASS": "random spellbook",
                "FOOD_CLASS": "random food"}.get(cls, sn.lower())

    role_src = preprocess(read("src/role.c"))[0]
    start = role_src.index("roles[NUM_ROLES+1] = {") + len("roles[NUM_ROLES+1] = ")
    table = c_init(role_src[start:])
    u_init = preprocess(read("src/u_init.c"))[0]
    def trobj(name):
        m = re.search(r"struct trobj %s\[\] = (\{.*?\n\};)" % re.escape(name), u_init, re.S)
        items = []
        for row in c_init(m.group(1)[:-1]):
            if not row or row[0] == "0":
                continue
            sn, spe, cls, qmin, qmax, bless = row
            q = int(qmin) if qmin == qmax else "%s–%s" % (qmin, qmax)
            spe = None if spe in ("UNDEF_SPE", "'\\177'") else int(spe)
            items.append(dict(name=obj_name(sn, cls), sn=sn if sn != "UNDEF_TYP" else None, qty=q,
                              spe=spe, blessed=bless == "1"))
        return items
    def skills(name):
        m = re.search(r"def_skill %s\[\] = (\{.*?\n\};)" % re.escape(name), u_init, re.S)
        out = []
        for row in c_init(m.group(1)[:-1]):
            if row and row[0] != "P_NONE":
                out.append([nice(row[0]).replace("p ", "", 1), SKILL_LEVEL.get(row[1], row[1])])
        return out
    attrib = preprocess(read("src/attrib.c"))[0]
    def innate(name):
        m = re.search(r"%s\[\] = (\{.*?\{ 0, 0, 0, 0 \} \})" % re.escape(name), attrib, re.S)
        out = []
        for row in c_init(m.group(1)):
            if row and row[0] != "0":
                prop = re.sub(r"[&()\s]", "", row[1])
                msg = cstr(row[2])
                out.append(dict(level=int(row[0]), what=INTRINSIC.get(prop, prop),
                                msg=("You feel %s!" % msg) if msg else None))
        return out

    races = {"MH_HUMAN": "human", "MH_ELF": "elf", "MH_DWARF": "dwarf", "MH_GNOME": "gnome", "MH_ORC": "orc"}
    aligns = {"ROLE_LAWFUL": "lawful", "ROLE_NEUTRAL": "neutral", "ROLE_CHAOTIC": "chaotic"}
    out = []
    for r in table:
        if not isinstance(r, list) or not isinstance(r[0], list) or r[0][0] == "0":
            continue
        name = cstr(r[0][0])
        inv_names, skill_tab, abil = ROLE_TABLES[name]
        allow = [t.strip() for t in r[18].split("|")]
        e1 = r[15].strip(); e2 = r[16].strip()
        role = dict(
            name=name, female=cstr(r[0][1]), code=cstr(r[5]),
            ranks=[[cstr(x[0]), cstr(x[1])] for x in r[1]],
            gods=[dict(align=al, name=(g or "").lstrip("_") or None, goddess=(g or "").startswith("_"))
                  for al, g in (("lawful", cstr(r[2])), ("neutral", cstr(r[3])), ("chaotic", cstr(r[4])))],
            races=[races[t] for t in allow if t in races],
            aligns=[aligns[t] for t in allow if t in aligns],
            pet=pm(r[9]), quest=dict(home=cstr(r[6]), goal=cstr(r[7]), leader=pm(r[10]), guardian=pm(r[11]),
                                     nemesis=pm(r[12]), enemies=[x for x in (pm(r[13]), pm(r[14])) if x],
                                     enemy_classes=[syms[s][1] for s in (e1, e2) if s in syms],
                                     artifact=arti.get(r[17].strip(), {}).get("name")),
            attr_base=[int(x) for x in r[19]], hp=[int(x) for x in r[21]], energy=[int(x) for x in r[22]],
            align_record=int(r[24]),
            spell=dict(base=int(r[25]), heal=int(r[26]), shield=int(r[27]), armor=int(r[28]),
                       stat=STAT.get(r[29].strip(), r[29].strip()), special=obj_name(r[30].strip(), "").replace("spellbook of ", ""),
                       special_bonus=int(r[31])),
            inventory=[trobj(t) for t in inv_names],
            extras=[dict(item=i, chance=c) for i, c in ROLE_EXTRAS.get(name, [])],
            skills=skills(skill_tab), intrinsics=innate(abil))
        out.append(role)
    race_abil = {r: innate(r[:3] + "_abil") for r in ("human", "elf", "dwarf", "gnome", "orc")}
    return out, race_abil


# ------------------------------------------------------- encyclopedia --
def data_base():
    """The game's encyclopedia, dat/data.base: [(keys, text lines)]."""
    entries, keys, text = [], [], []
    for line in read("dat/data.base").split("\n"):
        if line.startswith("#"):
            continue
        if line[:1] in ("\t", " ") or (not line.strip() and text):
            text.append(line)
            continue
        if not line.strip():
            continue
        if text:
            entries.append((keys, text)); keys, text = [], []
        keys.append(line.strip().lower())
    if keys:
        entries.append((keys, text))
    return entries


def db_lookup(entries, name):
    import fnmatch
    name = name.lower()
    for keys, text in entries:
        for k in keys:
            neg = k.startswith("~")
            pat = k[1:] if neg else k
            if fnmatch.fnmatchcase(name, pat.replace("[", "[[]")):
                if neg:
                    break
                return text
    return None


def db_paragraphs(lines):
    """Turn an entry's lines into paragraphs.  A citation (a line of only
    "[...]" text) is kept as its own paragraph; a line indented further than
    the paragraph it is in (verse) keeps its line break."""
    paras, cur = [], []
    def flush():
        if cur:
            paras.append("\n".join(cur)); cur.clear()
    for raw in lines:
        if not raw.strip():
            flush(); continue
        body = raw.lstrip("\t ")
        depth = len(raw) - len(raw.lstrip("\t"))
        if body.startswith("[") and body.rstrip().endswith("]") and depth > 1:
            flush(); paras.append("— " + body.strip()[1:-1]); continue
        if cur and depth > 1:
            cur.append(body.rstrip())
        elif cur:
            cur[-1] += " " + body.strip()
        else:
            cur.append(body.strip())
    flush()
    return paras


def build_encyclopedia(mons):
    entries = data_base()
    out = {}
    for m in mons:
        t = db_lookup(entries, m["name"])
        if t:
            out[m["id"]] = db_paragraphs(t)
    return out


LEVEL_MAPS = ("minend-1", "minend-2", "minend-3")


def build_level_maps():
    maps = {}
    for name in LEVEL_MAPS:
        text = read("dat/%s.lua" % name)
        rows = re.search(r"des\.map\(.*?\[\[\n(.*?)\]\]", text, re.S).group(1).split("\n")[:-1]
        width = max(len(r) for r in rows)
        maps[name] = [r.ljust(width) for r in rows]
    return maps


def git_info():
    try:
        r = lambda *c: subprocess.run(["git", "-C", SRC, *c], capture_output=True, text=True).stdout.strip()
        return dict(commit=r("rev-parse", "--short", "HEAD"), branch=r("branch", "--show-current"),
                    date=r("log", "-1", "--format=%cs"))
    except Exception:
        return {}


def version():
    t = read("include/patchlevel.h")
    v = [re.search(r"#define %s (\d+)" % k, t).group(1) for k in ("VERSION_MAJOR", "VERSION_MINOR", "PATCHLEVEL")]
    return ".".join(v)


def write_js(fname, var, data, meta):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, fname), "w", encoding="utf-8") as f:
        f.write("/* GENERATED by tools/build_data.py from NetHack source - do not edit by hand. */\n")
        f.write("window.NH = window.NH || {};\n")
        f.write("NH.source = %s;\n" % json.dumps(meta))
        f.write("NH.%s = [\n" % var)
        f.write(",\n".join(json.dumps(d, separators=(",", ":"), ensure_ascii=False) for d in data))
        f.write("\n];\n")


if __name__ == "__main__":
    meta = dict(version=version(), generated=datetime.date.today().isoformat(), **git_info())
    objs, mons = build_objects(), build_monsters()
    roles, race_abil = build_roles(objs, mons)
    write_js("objects.js", "objects", objs, meta)
    write_js("monsters.js", "monsters", mons, meta)
    write_js("roles-data.js", "roleData", roles, meta)
    with open(os.path.join(OUT, "roles-data.js"), "a", encoding="utf-8") as f:
        f.write("NH.raceIntrinsics = %s;\n" % json.dumps(race_abil, ensure_ascii=False))
    enc = build_encyclopedia(mons)
    with open(os.path.join(OUT, "encyclopedia.js"), "w", encoding="utf-8") as f:
        f.write("/* GENERATED by tools/build_data.py from dat/data.base, the game's own\n"
                "   encyclopedia (what the game shows when you look something up).  Do not edit by hand. */\n")
        f.write("window.NH = window.NH || {};\nNH.monsterText = {\n")
        f.write(",\n".join("%s:%s" % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in enc.items()))
        f.write("\n};\n")
    level_maps = build_level_maps()
    with open(os.path.join(OUT, "level-maps.js"), "w", encoding="utf-8") as f:
        f.write("/* GENERATED by tools/build_data.py from the des.map in each dat/*.lua - do not edit by hand. */\n")
        f.write("window.NH = window.NH || {};\nNH.levelMaps = {\n")
        f.write(",\n".join("%s:[\n%s\n]" % (json.dumps(k), ",\n".join(json.dumps(r) for r in v))
                           for k, v in level_maps.items()))
        f.write("\n};\n")
    from collections import Counter
    print("source", meta)
    print("objects", len(objs), dict(Counter(o["cls"] for o in objs)))
    print("monsters", len(mons), "with encyclopedia text", len(enc))
    print("roles", len(roles))
