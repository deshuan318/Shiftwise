#!/usr/bin/env python3
# Colors: Verix layout lists only Verix Dark/Light; the four legacy themes live under the Classic layout.
import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "uicolors:v1" in s:
    print("Already patched."); sys.exit(0)
def one(old, new):
    global s
    if s.count(old) != 1:
        print(f"ABORT: anchor count {s.count(old)}:\n  {old[:100]}"); sys.exit(1)
    s = s.replace(old, new)
one('{Object.values(THEMES).map(theme => {\n                          const isActive = themeId === theme.id;',
    '{Object.values(THEMES).filter(th => (uiStyle === "verix") === th.id.startsWith("verix_")).map(theme => {\n                          const isActive = themeId === theme.id;')
i = s.index('localStorage.setItem("sw_ui", uiStyle)')
j = s.index('\n  }, [', i); k = s.index('\n', j + 1)
eff = ('\n  // uicolors:v1 keep layout and colours paired: Verix layout -> Verix Dark/Light, Classic layout -> the four original themes\n'
       '  useEffect(() => {\n'
       '    const isV = themeId.startsWith("verix_");\n'
       '    if (uiStyle === "verix" && !isV) setThemeId(themeId === "commander" ? "verix_dark" : "verix_light");\n'
       '    else if (uiStyle === "classic" && isV) setThemeId(themeId === "verix_dark" ? "commander" : "fieldwork");\n'
       '  }, [uiStyle, themeId]);')
s = s[:k] + eff + s[k:]
open(path, "w").write(s); print("patched:", path)
