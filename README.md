# UbersichtDesk

Виджеты рабочего стола для [Übersicht](https://tracesof.net/uebersicht/): статистика системы, день недели и погода, батареи Mac/AirPods, календарь.

## Виджеты (`desk/`)

| Файл | Где | Что показывает |
|---|---|---|
| `stats.jsx` | слева сверху | CPU, GPU, RAM с графиками за ~2 минуты |
| `clock.jsx` | по центру | день недели (Anurati), дата, время, погода |
| `batteries.jsx` | справа сверху | Mac + AirPods (левый, правый, кейс), молния при зарядке |
| `calendar.jsx` | справа | месяц; скролл над месяцем — листать месяцы, над годом — годы, двойной клик — сегодня |
| `nowplaying.jsx.off` | — | плеер Spotify/Music, **выключен** (переименуй в `.jsx`, чтобы включить) |
| `np-*.applescript` | — | скрипты для плеера |

Данные берутся только из встроенных средств macOS: `top`, `ioreg`, `vm_stat`, `pmset -g accps`, `system_profiler`.
Погода — [Open-Meteo](https://open-meteo.com) без ключа, кэш 10 минут в `~/Library/Caches/ubersicht-weather.json`.
Город задаётся в `clock.jsx` (`LAT`/`LON`, сейчас Бишкек).

## Установка

```sh
./install.sh          # виджеты + шрифты
./install.sh --apps   # + скачать Übersicht и Wallper, запустить их
```

Новый Mac с нуля:

```sh
git clone git@github.com:Omar9526/widgets.git ~/Desktop/UbersichtDesk
~/Desktop/UbersichtDesk/install.sh --apps
```

Вручную остаётся: выбрать обои в Wallper и (по желанию) добавить Übersicht в автозапуск.

После правок в репозитории снова запусти `./install.sh` — он скопирует виджеты в
`~/Library/Application Support/Übersicht/widgets/desk/`.

## Что скачивалось и ставилось

| Что | Версия | Откуда | Куда |
|---|---|---|---|
| Übersicht | 1.6.82 | tracesof.net/uebersicht/releases/Uebersicht-1.6.82.app.zip | `/Applications/Übersicht.app` |
| Wallper (живые обои) | 1.13.1 | github.com/alxndlk/wallper-app (релиз 1.13.1) | `/Applications/Wallper.app` |
| Шрифт Anurati | — | github.com/JayRaido/Anurati-Regular.woff2 | `~/Library/Fonts/Anurati-Regular.ttf` |
| Шрифт Quicksand (OFL) | variable | github.com/google/fonts | `~/Library/Fonts/Quicksand.ttf` |

Обе программы проверены: подписаны Developer ID и нотаризованы Apple.

## Известные ограничения

- Нет температуры CPU: на Apple Silicon без sudo её отдаёт только сторонняя утилита (например, `macmon`), она не установлена.
- Нет строки лимита Claude из исходного скрина.
- Если виджеты пропали — перезапусти Übersicht (после первого запуска он однажды завис и не поднял свой сервер).
