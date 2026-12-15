# Schedule skin, part 3: employee colours stay (avatar and shift tint). Run after parts 1 and 2.
import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "avatar(T,emp.color)" in s: print("Already patched."); sys.exit(0)
for a,b in [("skin.schedule.avatar(T)","skin.schedule.avatar(T,emp.color)"),
            ("skin.schedule.shift(T, st.color, draggedShift?.empId===emp.id&&draggedShift?.dayIdx===di)","skin.schedule.shift(T, st.color, draggedShift?.empId===emp.id&&draggedShift?.dayIdx===di, emp.color)")]:
    if s.count(a)!=1: print("ABORT: anchor count",s.count(a),"for",a); sys.exit(1)
    s=s.replace(a,b)
open(p,"w").write(s); print("patched:",p)
