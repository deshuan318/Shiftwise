import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/VerixTab.jsx"
s=open(p).read()
if "VerixTabLegacy" in s: print("Already patched."); sys.exit(0)
a="export default function VerixTab("
if s.count(a)!=1: print("ABORT: anchor count",s.count(a)); sys.exit(1)
s=s.replace(a,"function VerixTabLegacy(")
b='import { useState, useEffect, useRef } from "react";'
if s.count(b)!=1: print("ABORT: import anchor"); sys.exit(1)
s=s.replace(b,b+'\nimport { getSkin } from "./skins/index.js";')
s+='''
// Skin switch: themes with a skin that has a VerixPage use it, everyone else keeps the original page.
export default function VerixTab(props) {
  const skin = getSkin(props.T);
  return skin?.VerixPage ? <skin.VerixPage {...props} /> : <VerixTabLegacy {...props} />;
}
'''
open(p,"w").write(s); print("patched:",p)
