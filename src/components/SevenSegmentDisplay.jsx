import './SevenSegmentDisplay.css'

const SEGMENT_PATHS = {
  a: 'M 30 20 H 70',
  b: 'M 81 34 V 80',
  c: 'M 81 100 V 146',
  d: 'M 30 160 H 70',
  e: 'M 19 100 V 146',
  f: 'M 19 34 V 80',
  g: 'M 30 90 H 70',
}

const SEGMENT_KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

const DIGIT_SEGMENTS = {
  0: ['a', 'b', 'c', 'd', 'e', 'f'],
  1: ['b', 'c'],
  2: ['a', 'b', 'g', 'e', 'd'],
  3: ['a', 'b', 'g', 'c', 'd'],
  4: ['f', 'g', 'b', 'c'],
  5: ['a', 'f', 'g', 'c', 'd'],
  6: ['a', 'f', 'g', 'e', 'c', 'd'],
  7: ['a', 'b', 'c'],
  8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  9: ['a', 'b', 'c', 'd', 'f', 'g'],
}

const COLON_DOTS = [60, 120]

function Digit({ value }) {
  const activeSegments = DIGIT_SEGMENTS[value] ?? []

  return (
    <svg
      className="digit"
      viewBox="0 0 100 180"
      aria-hidden="true"
      focusable="false"
    >
      {SEGMENT_KEYS.map((key) => (
        <path
          key={`track-${key}`}
          className="segment segment--track"
          d={SEGMENT_PATHS[key]}
        />
      ))}
      {SEGMENT_KEYS.map((key) => {
        const isOn = activeSegments.includes(key)
        return (
          <g
            key={key}
            className={`segment-group ${isOn ? 'is-on' : 'is-off'}`}
          >
            <path className="segment segment--led" d={SEGMENT_PATHS[key]} />
            <path className="segment segment--core" d={SEGMENT_PATHS[key]} />
          </g>
        )
      })}
    </svg>
  )
}

function Colon({ lit }) {
  return (
    <svg
      className={`colon ${lit ? 'is-lit' : 'is-dim'}`}
      viewBox="0 0 24 180"
      aria-hidden="true"
      focusable="false"
    >
      {COLON_DOTS.map((cy) => (
        <g key={cy} className="colon__dot">
          <circle className="colon__led" cx="12" cy={cy} r="8.5" />
          <circle className="colon__core" cx="12" cy={cy} r="2.6" />
        </g>
      ))}
    </svg>
  )
}

/**
 * A six-digit, seven-segment LED clock face. Decorative by design: the
 * surrounding timer element carries the accessible time label.
 */
export default function SevenSegmentDisplay({ time, hour12 }) {
  const digits = [
    time.hour[0],
    time.hour[1],
    time.minute[0],
    time.minute[1],
    time.second[0],
    time.second[1],
  ]
  const colonsLit = Number(time.second) % 2 === 0

  return (
    <div className="clock-display">
      <Digit value={digits[0]} />
      <Digit value={digits[1]} />
      <Colon lit={colonsLit} />

      <Digit value={digits[2]} />
      <Digit value={digits[3]} />
      <Colon lit={colonsLit} />

      <div className="seconds-group">
        <Digit value={digits[4]} />
        <Digit value={digits[5]} />
      </div>

      {hour12 && (
        <div className="meridiem">
          <span className={time.dayPeriod === 'AM' ? 'is-active' : ''}>AM</span>
          <span className={time.dayPeriod === 'PM' ? 'is-active' : ''}>PM</span>
        </div>
      )}
    </div>
  )
}
