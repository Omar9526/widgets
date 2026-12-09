// Правая колонка: календарь месяца.
// Скролл над названием месяца — листает месяцы, над годом — годы.
// Двойной клик по названию месяца или году — вернуться к текущему месяцу.
export const refreshFrequency = 60000;
export const command = "true";

const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY",
  "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

export const initialState = { offset: 0 }; // смещение в месяцах от текущего

export const updateState = (event, prev) => {
  switch (event.type) {
    case "SHIFT": return { ...prev, offset: prev.offset + event.by };
    case "RESET": return { ...prev, offset: 0 };
    default: return prev;
  }
};

// Трекпад шлёт много мелких событий — копим дельту и листаем по порогу
let acc = 0;
let lastStep = 0;
const onWheel = (dispatch, unit) => (e) => {
  e.preventDefault();
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  acc += d;
  const now = Date.now();
  if (Math.abs(acc) >= 40 && now - lastStep > 120) {
    dispatch({ type: "SHIFT", by: (acc > 0 ? 1 : -1) * unit });
    acc = 0;
    lastStep = now;
  }
};

export const className = `
  top: 132px;
  right: 18px;
  width: 225px;
  color: #fff;
  text-align: center;
  text-shadow: 0 1px 4px rgba(0,0,0,.3);
  -webkit-font-smoothing: antialiased;
  .month, .year { cursor: ns-resize; user-select: none; display: inline-block; }
  .month {
    font-family: "Anurati", sans-serif;
    font-size: 22px;
    letter-spacing: 9px;
    margin-right: -9px;
    padding: 2px 0;
  }
  .year {
    font-family: "Quicksand", sans-serif;
    font-weight: 700;
    font-size: 11px;
    letter-spacing: 3px;
    margin-top: 8px;
    padding: 2px 6px;
  }
  .month:hover, .year:hover { opacity: .8; }
  .grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    row-gap: 11px;
    margin-top: 12px;
    font-family: "Quicksand", sans-serif;
    font-weight: 700;
    font-size: 12px;
  }
  .wd { font-size: 10px; opacity: .75; }
  .past { opacity: .55; }
  .today span { border-bottom: 1.5px solid #fff; padding-bottom: 1px; }
`;

export const render = ({ offset }, dispatch) => {
  const now = new Date();
  const view = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = view.getFullYear(), m = view.getMonth();
  const isCurrent = y === now.getFullYear() && m === now.getMonth();
  const viewIsPast = view < new Date(now.getFullYear(), now.getMonth(), 1);
  const d = now.getDate();

  const first = (view.getDay() + 6) % 7; // понедельник = 0
  const count = new Date(y, m + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<div key={`e${i}`} />);
  for (let day = 1; day <= count; day++) {
    let cls = "";
    if (isCurrent) cls = day === d ? "today" : day < d ? "past" : "";
    else if (viewIsPast) cls = "past";
    cells.push(<div key={day} className={cls}><span>{day}</span></div>);
  }

  const reset = () => dispatch({ type: "RESET" });

  return (
    <div>
      <div className="month" onWheel={onWheel(dispatch, 1)} onDoubleClick={reset}>{MONTHS[m]}</div>
      <div>
        <div className="year" onWheel={onWheel(dispatch, 12)} onDoubleClick={reset}>- {y} -</div>
      </div>
      <div className="grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((w, i) => (
          <div key={`w${i}`} className="wd">{w}</div>
        ))}
        {cells}
      </div>
    </div>
  );
};
