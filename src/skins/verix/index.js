// The Verix skin. Each area the skin redesigns is one slot here.
// To add an area: build it in this folder, export it below, then add a
// `skin?.Slot ? <skin.Slot .../> : (original layout)` switch in App.jsx.
import OverviewKpis from "./OverviewKpis.jsx";
import OverviewPanels from "./OverviewPanels.jsx";
import { safe } from "./kit.jsx";
import topBar from "./topbar.js";
import VerixPage from "./VerixPage.jsx";
import schedule from "./schedule.js";
import coverage from "./coverage.js";
import insights from "./insights.js";
import settings from "./settings.js";
import { vars } from "./tokens.js";

export default {
  id: "verix",
  OverviewKpis: safe(OverviewKpis),
  OverviewPanels: safe(OverviewPanels),
  VerixPage: safe(VerixPage),
  topBar,
  schedule,
  coverage,
  insights,
  settings,
  vars,
  // Next: Dashboard charts
};
