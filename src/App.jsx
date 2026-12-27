import { useEffect, useState } from 'react'
import SevenSegmentDisplay from './components/SevenSegmentDisplay.jsx'
import {
  BrandMark,
  CheckIcon,
  ChevronDownIcon,
  ExitFullscreenIcon,
  FullscreenIcon,
  GlobeIcon,
  PinIcon,
} from './components/icons.jsx'
import { useNow } from './hooks/useNow.js'
import {
  STORAGE_KEY,
  THEMES,
  TIMEZONES,
  WORLD_CITIES,
  getDateMeta,
  getDayProgress,
  getOffsetLabel,
  getZoneCityName,
  getZonedParts,
  readPreferences,
} from './lib/time.js'
import './App.css'

const pad = (value) => String(value).padStart(2, '0')

function App() {
  const now = useNow()
  const [preferences, setPreferences] = useState(readPreferences)
  const [localTimeZone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  )
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  )
  const [fullscreenAvailable] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenEnabled),
  )

  const { hour12, accent, zone } = preferences
  const activeTimeZone = zone === 'local' ? localTimeZone : zone
  const activeZoneOption =
    zone === 'local' ? null : TIMEZONES.find((item) => item.value === zone)
  const zoneCity = activeZoneOption?.label ?? getZoneCityName(activeTimeZone)
  const zoneKicker = zone === 'local' ? 'Local time' : 'World clock'
  const localCity = getZoneCityName(localTimeZone)

  const time = getZonedParts(now, activeTimeZone, hour12)
  const offset = getOffsetLabel(now, activeTimeZone)
  const { dayOfYear, daysInYear, weekNumber } = getDateMeta(
    time.year,
    time.monthIndex,
    time.day,
  )
  const dayProgress = getDayProgress(time.hour24, time.minute, time.second)
  const elapsedPercent = Math.floor(dayProgress)
  const isoDate = `${time.year}-${pad(time.monthIndex + 1)}-${pad(time.day)}`
  const spokenTime = hour12
    ? `${Number(time.hour)}:${time.minute} ${time.dayPeriod}`
    : `${time.hour}:${time.minute}`
  const timerLabel = `${zoneCity} time is ${spokenTime}, ${time.weekday}, ${time.day} ${time.month} ${time.year}. Day ${dayOfYear} of ${daysInYear}, ${elapsedPercent} percent elapsed.`

  const worldClocks = WORLD_CITIES.map(({ city, timeZone }) => ({
    city,
    timeZone,
    time: getZonedParts(now, timeZone, hour12),
    offset: getOffsetLabel(now, timeZone),
  }))

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      // Storage can be blocked (private mode, embedded views); the clock still works.
    }
  }, [preferences])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const updatePreference = (patch) => {
    setPreferences((current) => ({ ...current, ...patch }))
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      // Fullscreen can be blocked by browser policy; keep the clock running.
    }
  }

  const selectCity = (timeZone) => {
    updatePreference({
      zone: timeZone === localTimeZone ? 'local' : timeZone,
    })
  }

  return (
    <div className="app" data-accent={accent}>
      <header className="topbar">
        <div className="brand">
          <BrandMark className="brand__mark" />
          <span className="brand__name">Meridian</span>
          <span className="brand__tag">Digital clock</span>
        </div>

        <div className="topbar__actions">
          <span className="live-pill">
            <span className="live-pill__dot" aria-hidden="true" />
            Live
          </span>
          {fullscreenAvailable && (
            <button
              type="button"
              className="icon-button"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
              }
              title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <ExitFullscreenIcon className="icon-button__icon" />
              ) : (
                <FullscreenIcon className="icon-button__icon" />
              )}
            </button>
          )}
        </div>
      </header>

      <main className="stage">
        <h1 className="sr-only">Meridian — live digital clock</h1>

        <section className="hero">
          <div className="zone-line">
            <span className="zone-line__kicker">
              <PinIcon className="zone-line__pin" />
              {zoneKicker}
            </span>
            <span className="zone-line__dot" aria-hidden="true" />
            <span className="zone-line__city">{zoneCity}</span>
            <span className="zone-line__offset">{offset}</span>
          </div>

          <div className="clock" role="timer" aria-label={timerLabel}>
            <div className="clock__face" aria-hidden="true">
              <SevenSegmentDisplay time={time} hour12={hour12} />
            </div>
          </div>

          <time className="date-line" dateTime={isoDate}>
            <em>{time.weekday}</em>, {time.day} {time.month} {time.year}
          </time>

          <p className="meta-line">
            <span>Week {weekNumber}</span>
            <span className="meta-line__dot" aria-hidden="true" />
            <span>
              Day {dayOfYear} of {daysInYear}
            </span>
            <span className="meta-line__dot" aria-hidden="true" />
            <span>{elapsedPercent}% elapsed</span>
          </p>

          <div className="day-progress">
            <div
              className="day-progress__track"
              role="progressbar"
              aria-label="Day progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={elapsedPercent}
              aria-valuetext={`${elapsedPercent}% of the day elapsed`}
            >
              <span
                className="day-progress__fill"
                style={{ width: `${dayProgress}%` }}
              >
                <span className="day-progress__spark" />
              </span>
            </div>
            <div className="day-progress__labels" aria-hidden="true">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <section className="controls" aria-label="Clock settings">
          <div className="control control--zone">
            <label className="control__label" htmlFor="timezone-select">
              Time zone
            </label>
            <div className="select-wrap">
              <GlobeIcon className="select-wrap__icon" />
              <select
                id="timezone-select"
                className="select-wrap__select"
                value={zone}
                onChange={(event) =>
                  updatePreference({ zone: event.target.value })
                }
              >
                <option value="local">Local · {localCity}</option>
                {TIMEZONES.map((timezone) => (
                  <option key={timezone.value} value={timezone.value}>
                    {timezone.label} · {timezone.region}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="select-wrap__chevron" />
            </div>
          </div>

          <div className="control control--format">
            <span className="control__label" id="format-label">
              Time format
            </span>
            <div
              className="segmented"
              role="group"
              aria-labelledby="format-label"
              data-format={hour12 ? '12' : '24'}
            >
              <span className="segmented__thumb" aria-hidden="true" />
              <button
                type="button"
                className="segmented__option"
                aria-pressed={!hour12}
                onClick={() => updatePreference({ hour12: false })}
              >
                24H
              </button>
              <button
                type="button"
                className="segmented__option"
                aria-pressed={hour12}
                onClick={() => updatePreference({ hour12: true })}
              >
                12H
              </button>
            </div>
          </div>

          <div className="control control--accent">
            <span className="control__label" id="accent-label">
              Accent
            </span>
            <div
              className="swatches"
              role="group"
              aria-labelledby="accent-label"
            >
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className="swatch"
                  style={{ '--swatch': theme.swatch }}
                  aria-label={`${theme.name} accent`}
                  aria-pressed={accent === theme.id}
                  title={theme.name}
                  onClick={() => updatePreference({ accent: theme.id })}
                >
                  <span className="swatch__dot">
                    {accent === theme.id && (
                      <CheckIcon className="swatch__check" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="world" aria-labelledby="world-title">
          <div className="world__head">
            <h2 className="world__title" id="world-title">
              World clocks
            </h2>
            <p className="world__hint">Select a city to switch the clock</p>
          </div>

          <div className="world__grid">
            {worldClocks.map(
              ({ city, timeZone, time: cityTime, offset: cityOffset }) => {
                const isActive = activeTimeZone === timeZone
                const cityHourLabel = hour12
                  ? `${cityTime.hour}:${cityTime.minute} ${cityTime.dayPeriod}`
                  : `${cityTime.hour}:${cityTime.minute}`

                return (
                  <button
                    key={timeZone}
                    type="button"
                    className="city-card"
                    data-active={isActive}
                    aria-pressed={isActive}
                    aria-label={`Switch clock to ${city}. ${cityTime.weekday}, ${cityTime.day} ${cityTime.month}, ${cityHourLabel}`}
                    onClick={() => selectCity(timeZone)}
                  >
                    <span className="city-card__top">
                      <span className="city-card__name">{city}</span>
                      <span className="city-card__meta">
                        <span className="city-card__day">
                          {cityTime.weekday.slice(0, 3)} ·{' '}
                        </span>
                        {cityOffset}
                      </span>
                    </span>
                    <span className="city-card__time">
                      {cityTime.hour}:{cityTime.minute}
                      <span className="city-card__seconds">
                        :{cityTime.second}
                      </span>
                      {hour12 && (
                        <span className="city-card__period">
                          {cityTime.dayPeriod}
                        </span>
                      )}
                    </span>
                  </button>
                )
              },
            )}
          </div>
        </section>
      </footer>
    </div>
  )
}

export default App
