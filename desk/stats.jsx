// Левая колонка: CPU / GPU / RAM с графиками
export const refreshFrequency = 2000;

export const command = `
cpu=$(top -l 2 -n 0 -s 1 | awk '/CPU usage/{u=$3;s=$5} END{sub("%","",u);sub("%","",s);print u+s}')
gpu=$(ioreg -r -d 1 -w 0 -c IOAccelerator | grep -oE '"Device Utilization %"=[0-9]+' | head -1 | cut -d= -f2)
total=$(sysctl -n hw.memsize)
used=$(vm_stat | awk '/page size of/{ps=$8} /Pages active/{a=$3} /Pages wired down/{w=$4} /occupied by compressor/{c=$5} END{gsub("\\\\.","",a);gsub("\\\\.","",w);gsub("\\\\.","",c);print (a+w+c)*ps}')
echo "$cpu \${gpu:-0} $used $total"
`;

export const initialState = { cpu: [], gpu: [], ram: [], last: null };

const push = (arr, v) => [...arr.slice(-59), v];

export const updateState = (e, prev) => {
  if (e.error || !e.output) return prev;
  const [cpu, gpu, used, total] = e.output.trim().split(/\s+/).map(Number);
  if (!total) return prev;
  return {
    cpu: push(prev.cpu, cpu),
    gpu: push(prev.gpu, gpu),
    ram: push(prev.ram, (used / total) * 100),
    last: { cpu, gpu, used, total },
  };
};

export const className = `
  top: 46px;
  left: 18px;
  width: 150px;
  color: #fff;
  font-family: "Quicksand", sans-serif; font-weight: 700;
  text-shadow: 0 1px 3px rgba(0,0,0,.35);
  -webkit-font-smoothing: antialiased;
  .row { margin-bottom: 18px; }
  .head { display: flex; justify-content: space-between; align-items: baseline; }
  .label { font-size: 12px; opacity: .9; }
  .label span { margin-left: 6px; }
  .val { font-size: 14px; }
  .sub { font-size: 10px; opacity: .75; margin-top: 5px; }
  svg { display: block; margin-top: 6px; overflow: visible; }
`;

const W = 150, H = 16;

const Spark = ({ data }) => {
  const n = 60;
  const pts = data
    .map((v, i) => {
      const x = ((n - data.length + i) / (n - 1)) * W;
      const y = H - (Math.min(Math.max(v, 0), 100) / 100) * H;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={W} height={H}>
      <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,.35)" strokeWidth="1" />
      {data.length > 1 && (
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
      )}
    </svg>
  );
};

export const render = ({ cpu, gpu, ram, last }) => {
  if (!last) return null;
  const gb = (b) => (b / 1024 ** 3).toFixed(1);
  return (
    <div>
      <div className="row">
        <div className="head">
          <div className="label">CPU</div>
          <div className="val">{Math.round(last.cpu)}%</div>
        </div>
        <Spark data={cpu} />
      </div>
      <div className="row">
        <div className="head">
          <div className="label">GPU</div>
          <div className="val">{Math.round(last.gpu)}%</div>
        </div>
        <Spark data={gpu} />
      </div>
      <div className="row">
        <div className="head">
          <div className="label">RAM</div>
          <div className="val">{Math.round((last.used / last.total) * 100)}%</div>
        </div>
        <Spark data={ram} />
        <div className="sub">
          {gb(last.total - last.used)} of {Math.round(last.total / 1024 ** 3)} GB free
        </div>
      </div>
    </div>
  );
};
