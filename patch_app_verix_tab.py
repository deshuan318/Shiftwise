import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path, encoding="utf-8").read()

def once(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit("ABORT: anchor found %d times, expected %d: %s" % (n, count, old[:70]))
    s = s.replace(old, new)

if "VerixTab" in s:
    sys.exit("Already patched.")
if "verixListChips" not in s:
    sys.exit("ABORT: run patch_app_verix.py first.")

once('import { listChips, answerChip } from "./verixBank.js";\n',
     'import { listChips, answerChip } from "./verixBank.js";\nimport VerixTab from "./VerixTab.jsx";\n')
# the page must survive refresh and back/forward
once('["grid","coverage","insights","dashboard","recognition","settings","feedback"]',
     '["grid","coverage","insights","dashboard","recognition","settings","feedback","verix"]', 2)
once('    {key:"settings",    icon:"⚙️", label:"Settings"},\n',
     '    {key:"verix",       icon:"✦",  label:"Verix"},\n    {key:"settings",    icon:"⚙️", label:"Settings"},\n')
once('  async function verixMonthlyCount() {\n',
     '  // Typed text the bank can\'t answer: logged so you can see what owners ask for.\n  async function verixLogTyped(question) {\n    if (bizId) logVerixQuery({ dbGet, dbPost, dbPatch }, { businessId: bizId, question, source: "typed", answer: null, used: [], fellBack: true, ok: false });\n  }\n\n  async function verixMonthlyCount() {\n')
once('        {/* FEEDBACK TAB */}\n',
     '        {/* VERIX TAB */}\n        {tab==="verix" && <VerixTab T={T} loadChips={verixListChips} askChip={verixAskChip} monthlyCount={verixMonthlyCount} logTyped={verixLogTyped}/>}\n\n        {/* FEEDBACK TAB */}\n')
open(path, "w", encoding="utf-8").write(s)
print("patched:", path)
