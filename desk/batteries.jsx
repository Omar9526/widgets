// Правая колонка, верх: батарея Mac + AirPods (левый, правый, кейс) + прочие BT-устройства.
// Проценты — из system_profiler, статус зарядки — из `pmset -g accps`.
export const refreshFrequency = 20000;

export const command = `
pmset -g accps
echo "@@@"
system_profiler -json SPBluetoothDataType 2>/dev/null
`;

export const className = `
  top: 50px;
  right: 18px;
  color: #fff;
  font-family: "Quicksand", sans-serif;
  font-weight: 700;
  text-shadow: 0 1px 3px rgba(0,0,0,.3);
  -webkit-font-smoothing: antialiased;
  .row { display: flex; gap: 14px; justify-content: flex-end; }
  .item { display: flex; flex-direction: column; align-items: center; width: 40px; }
  .pct { font-size: 12px; margin-top: 6px; white-space: nowrap; display: flex; align-items: center; gap: 1px; }
  .bolt { width: 7px; height: 11px; }
  svg { filter: drop-shadow(0 1px 2px rgba(0,0,0,.25)); }
`;

const S = { fill: "none", stroke: "#fff", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };

// Наушник AirPods: «капля» головы + ножка. Правый — зеркальный.
const Bud = ({ flip }) => (
  <g {...S} transform={flip ? "translate(38 0) scale(-1 1)" : undefined}>
    <path d="M21.2 13.2c0-2.8-2.2-4.7-4.8-4.7-2.8 0-4.9 2.1-4.9 4.9 0 2.5 1.8 4.5 4.3 4.8l.7.1c.9.1 1.6.8 1.6 1.7v7.3c0 .9.7 1.6 1.6 1.6s1.6-.7 1.6-1.6V13.2z" />
    <circle cx="14.6" cy="12.6" r="1" fill="#fff" stroke="none" />
  </g>
);

// Кейс AirPods: округлый корпус, линия крышки, индикатор
const Case = () => (
  <g {...S}>
    <rect x="10.5" y="11.5" width="17" height="15" rx="5" />
    <path d="M10.5 16.5h17" />
    <circle cx="19" cy="21.5" r=".9" fill="#fff" stroke="none" />
  </g>
);

const Laptop = () => (
  <g {...S}>
    <rect x="11.5" y="12.5" width="15" height="10" rx="1.5" />
    <path d="M9.5 25.5h19" />
  </g>
);

const Device = () => (
  <g {...S}>
    <rect x="14" y="11" width="10" height="16" rx="2.5" />
  </g>
);

const ICON = {
  laptop: <Laptop />,
  budL: <Bud />,
  budR: <Bud flip />,
  case: <Case />,
  device: <Device />,
};

const Bolt = () => (
  <svg className="bolt" viewBox="0 0 7 11">
    <path d="M4.3 0L0 6.2h2.8L2.2 11 7 4.6H4.1z" fill="#fff" />
  </svg>
);

const Ring = ({ pct, icon, charging }) => {
  const r = 16.5, c = 2 * Math.PI * r;
  return (
    <div className="item">
      <svg width="40" height="40" viewBox="0 0 38 38">
        <circle cx="19" cy="19" r={r} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2.2" />
        <circle cx="19" cy="19" r={r} fill="none" stroke="#fff" strokeWidth="2.2"
          strokeDasharray={`${(c * pct) / 100} ${c}`} strokeLinecap="round"
          transform="rotate(-90 19 19)" />
        {ICON[icon]}
      </svg>
      <div className="pct">{charging && <Bolt />}{pct}%</div>
    </div>
  );
};

const num = (s) => {
  const n = parseInt(String(s ?? ""), 10);
  return Number.isNaN(n) ? null : n;
};

// Разбор `pmset -g accps`: [{ name, pct, charging }]
const parseAccps = (txt) =>
  txt
    .split("\n")
    .map((l) => /^\s*-(.*?)\s*\(id=\d+\)\s*(\d+)%;\s*([a-zA-Z ]+?)(;|\s+present|$)/.exec(l))
    .filter(Boolean)
    .map((m) => ({ name: m[1].trim(), pct: +m[2], charging: /^(charging|charged|finishing charge|AC attached)$/i.test(m[3].trim()) }));

export const render = ({ output }) => {
  if (!output) return null;
  const [pmRaw = "", btRaw = ""] = output.split("@@@");
  const acc = parseAccps(pmRaw);
  const onAC = /AC Power/.test(pmRaw);
  const items = [];

  const mac = acc.find((a) => a.name.startsWith("InternalBattery"));
  if (mac) items.push({ key: "mac", pct: mac.pct, icon: "laptop", charging: mac.charging || onAC });

  // Записи pmset без имени — обычно кейс AirPods
  const unnamed = acc.filter((a) => !a.name || /^\W*$/.test(a.name));

  try {
    const bt = JSON.parse(btRaw)?.SPBluetoothDataType?.[0] || {};
    (bt.device_connected || []).forEach((entry) => {
      const [name, d] = Object.entries(entry)[0];
      const left = num(d.device_batteryLevelLeft);
      const right = num(d.device_batteryLevelRight);
      const cas = num(d.device_batteryLevelCase);
      const main = num(d.device_batteryLevelMain);

      // Ищем запись pmset по имени (в pmset апостроф может быть битым — сравниваем по началу)
      const key = name.replace(/[^\p{L}\p{N} ]/gu, "").slice(0, 4);
      const pm = acc.find((a) => a.name && !a.name.startsWith("InternalBattery") &&
        a.name.replace(/[^\p{L}\p{N} ]/gu, "").startsWith(key));
      const budsCharging = pm ? pm.charging : false;

      if (left != null) items.push({ key: name + "L", pct: left, icon: "budL", charging: budsCharging });
      if (right != null) items.push({ key: name + "R", pct: right, icon: "budR", charging: budsCharging });
      if (cas != null) {
        const pmCase = unnamed.find((a) => a.pct === cas);
        items.push({ key: name + "C", pct: cas, icon: "case", charging: pmCase ? pmCase.charging : false });
      }
      if (main != null && left == null) {
        items.push({ key: name + "M", pct: main, icon: "device", charging: budsCharging });
      }
    });
  } catch (e) {}

  return (
    <div className="row">
      {items.map(({ key, ...p }) => <Ring key={key} {...p} />)}
    </div>
  );
};
