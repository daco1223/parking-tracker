// Where I Parked — Scriptable Widget
// Small or medium size recommended

const BIN_ID  = "69defb1636566621a8b49572";
const BIN_KEY = "$2a$10$jPykIq4SbqPxeY5ddxBfUu9V8JyTZwjeNSNXu5QJVlwEQGR3ur8O6";

const floorColors = {
  "2": "#ef4444", "3": "#f97316", "4": "#eab308",
  "5": "#22c55e", "6": "#14b8a6", "7": "#3b82f6",
  "8": "#8b5cf6", "9": "#ec4899", "10": "#f43f5e"
};

async function fetchFloor() {
  const req = new Request(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`);
  req.headers = { "X-Master-Key": BIN_KEY };
  const res = await req.loadJSON();
  return res.record;
}

function formatTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit"
  });
}

const widget = new ListWidget();
widget.backgroundColor = new Color("#0f172a");
widget.setPadding(16, 16, 16, 16);
widget.url = "https://daco1223.github.io/parking-tracker/";

let data;
try {
  data = await fetchFloor();
} catch (e) {
  data = { floor: null, time: null };
}

if (data.floor) {
  const color = new Color(floorColors[data.floor] || "#f59e0b");

  const label = widget.addText("PARKED ON");
  label.font = Font.boldSystemFont(11);
  label.textColor = new Color("#64748b");
  label.leftAlignText();

  widget.addSpacer(4);

  const floorText = widget.addText(data.floor);
  floorText.font = Font.boldSystemFont(64);
  floorText.textColor = color;
  floorText.leftAlignText();
  floorText.minimumScaleFactor = 0.5;

  const floorLabel = widget.addText("FLOOR");
  floorLabel.font = Font.boldSystemFont(13);
  floorLabel.textColor = new Color("#94a3b8");
  floorLabel.leftAlignText();

  if (data.time) {
    widget.addSpacer(6);
    const timeText = widget.addText(formatTime(data.time));
    timeText.font = Font.systemFont(10);
    timeText.textColor = new Color("#475569");
    timeText.leftAlignText();
  }
} else {
  widget.addSpacer();
  const noData = widget.addText("No floor saved");
  noData.font = Font.systemFont(14);
  noData.textColor = new Color("#475569");
  noData.centerAlignText();
  widget.addSpacer();
}

Script.setWidget(widget);
widget.presentSmall();
Script.complete();
