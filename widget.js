// Where I Parked — Scriptable Widget
// Widget setting: When Interacting → Run Script

const BIN_ID  = "69defb1636566621a8b49572";
const BIN_KEY = "$2a$10$jPykIq4SbqPxeY5ddxBfUu9V8JyTZwjeNSNXu5QJVlwEQGR3ur8O6";

const FLOORS = ["2","3","4","5","6","7","8","9","10"];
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

async function saveFloor(floor, time) {
  const req = new Request(`https://api.jsonbin.io/v3/b/${BIN_ID}`);
  req.method = "PUT";
  req.headers = { "Content-Type": "application/json", "X-Master-Key": BIN_KEY };
  req.body = JSON.stringify({ floor, time });
  await req.loadJSON();
}

function formatTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit"
  });
}

function buildWidget(data) {
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#0f172a");
  widget.setPadding(16, 16, 16, 16);

  if (data && data.floor) {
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
    const noData = widget.addText("Tap to set floor");
    noData.font = Font.systemFont(14);
    noData.textColor = new Color("#475569");
    noData.centerAlignText();
    widget.addSpacer();
  }

  return widget;
}

async function showPicker() {
  const alert = new Alert();
  alert.title = "Where did you park?";

  for (const f of FLOORS) {
    alert.addAction("Floor " + f);
  }
  alert.addDestructiveAction("Found my car! (Clear)");
  alert.addCancelAction("Cancel");

  const idx = await alert.presentSheet();

  if (idx >= 0 && idx < FLOORS.length) {
    const floor = FLOORS[idx];
    const now = new Date().toISOString();
    await saveFloor(floor, now);
  } else if (idx === FLOORS.length) {
    await saveFloor(null, null);
  }
}

if (config.runsInWidget) {
  let data;
  try { data = await fetchFloor(); } catch(e) { data = {}; }
  Script.setWidget(buildWidget(data));
} else {
  await showPicker();
}

Script.complete();
