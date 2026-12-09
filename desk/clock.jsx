// Центр: день недели, дата, время, погода (Open-Meteo, кэш 10 минут)
// Координаты города — поменяй LAT/LON, если нужно не Бишкек.
const LAT = 42.87;
const LON = 74.59;

export const refreshFrequency = 10000;

export const command = `
f="$HOME/Library/Caches/ubersicht-weather.json"
if [ -z "$(find "$f" -mmin -10 2>/dev/null)" ]; then
  curl -s --max-time 10 "https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code" -o "$f.tmp" && mv "$f.tmp" "$f"
fi
cat "$f" 2>/dev/null
`;

const WEATHER = [
  [[0], "☀︎", "CLEAR"],
  [[1], "☀︎", "MOSTLY CLEAR"],
  [[2], "☁︎", "PARTLY CLOUDY"],
  [[3], "☁︎", "OVERCAST"],
  [[45, 48], "≡", "FOG"],
  [[51, 53, 55, 56, 57], "☂︎", "DRIZZLE"],
  [[61, 63, 65, 66, 67], "☂︎", "RAIN"],
  [[71, 73, 75, 77], "❄︎", "SNOW"],
  [[80, 81, 82], "☂︎", "SHOWERS"],
  [[85, 86], "❄︎", "SNOW SHOWERS"],
  [[95, 96, 99], "⚡︎", "STORM"],
];

const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY",
  "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

export const className = `
  top: 128px;
  left: 50%;
  transform: translateX(-50%);
  width: 900px;
  text-align: center;
  color: #fff;
  text-shadow: 0 2px 6px rgba(0,0,0,.25);
  -webkit-font-smoothing: antialiased;
  .day {
    font-family: "Anurati", sans-serif;
    font-size: 54px;
    letter-spacing: 30px;
    margin-right: -30px;
    line-height: 1;
  }
  .date, .time, .weather {
    font-family: "Quicksand", sans-serif;
    font-weight: 700;
    letter-spacing: 3.5px;
  }
  .date { font-size: 17px; margin-top: 40px; }
  .time { font-size: 17px; margin-top: 22px; }
  .weather { font-size: 13px; margin-top: 20px; }
  .weather .ic { margin-right: 8px; }
`;

export const render = ({ output }) => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");

  let weather = null;
  try {
    const cur = JSON.parse(output).current;
    const w = WEATHER.find(([codes]) => codes.includes(cur.weather_code)) || [null, "", ""];
    weather = (
      <div className="weather">
        <span className="ic">{w[1]}</span>
        {Math.round(cur.temperature_2m)}° {w[2]}
      </div>
    );
  } catch (e) {}

  return (
    <div>
      <div className="day">{DAYS[now.getDay()]}</div>
      <div className="date">
        {now.getDate()} {MONTHS[now.getMonth()]}, {now.getFullYear()}.
      </div>
      <div className="time">- {hh}:{mm} -</div>
      {weather}
    </div>
  );
};
