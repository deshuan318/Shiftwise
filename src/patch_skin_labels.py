import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "trendLbl" in s: print("Already patched."); sys.exit(0)
if "getSkin" not in s: print("ABORT: run patch_skin_overview.py first"); sys.exit(1)
def rep(a,b):
    global s
    n=s.count(a)
    if n!=1: print("ABORT: anchor count",n,"for",a[:70]); sys.exit(1)
    s=s.replace(a,b)
rep("const trendPct = [], trendSales = [];","const trendPct = [], trendSales = [], trendLbl = [];")
rep("trendPct.push(Math.round(lab / rev * 1000) / 10); trendSales.push(Math.round(rev));","trendPct.push(Math.round(lab / rev * 1000) / 10); trendSales.push(Math.round(rev)); trendLbl.push(dl(ws));")
rep("          trend: trendSales,\n","          trend: trendSales, labels: trendLbl,\n")
rep("mode: laborPctMode, onMode: setLaborPctMode, tone: lpTone, target: tgt, trend: trendPct,","mode: laborPctMode, onMode: setLaborPctMode, tone: lpTone, target: tgt, trend: trendPct, labels: trendLbl,")
open(p,"w").write(s); print("patched:",p)
