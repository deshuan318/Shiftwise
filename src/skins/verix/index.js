// The Verix skin. Each area the skin redesigns is one slot here.
// To add an area: build it in this folder, export it below, then add a
// `skin?.Slot ? <skin.Slot .../> : (original layout)` switch in App.jsx.
import OverviewKpis from "./OverviewKpis.jsx";
import OverviewPanels from "./OverviewPanels.jsx";

export default {
  id: "verix",
  OverviewKpis,
  OverviewPanels,
  // Next: ScheduleGrid, VerixPage
};
