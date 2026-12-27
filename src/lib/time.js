const DAY_MS = 86_400_000

export const STORAGE_KEY = 'meridian:preferences:v1'

export const THEMES = [
  { id: 'amber', name: 'Amber', swatch: '#ffb648' },
  { id: 'mint', name: 'Mint', swatch: '#5ef2c2' },
  { id: 'ice', name: 'Ice', swatch: '#67c8ff' },
  { id: 'rose', name: 'Rose', swatch: '#ff7292' },
]

export const TIMEZONES = [
  { value: 'Europe/London', label: 'London', region: 'United Kingdom' },
  { value: 'Europe/Paris', label: 'Paris', region: 'France' },
  { value: 'Europe/Berlin', label: 'Berlin', region: 'Germany' },
  { value: 'Europe/Istanbul', label: 'Istanbul', region: 'Türkiye' },
  { value: 'America/New_York', label: 'New York', region: 'United States' },
  { value: 'America/Chicago', label: 'Chicago', region: 'United States' },
  { value: 'America/Denver', label: 'Denver', region: 'United States' },
  { value: 'America/Los_Angeles', label: 'Los Angeles', region: 'United States' },
  { value: 'America/Sao_Paulo', label: 'São Paulo', region: 'Brazil' },
  { value: 'Asia/Dubai', label: 'Dubai', region: 'United Arab Emirates' },
  { value: 'Asia/Kolkata', label: 'Kolkata', region: 'India' },
  { value: 'Asia/Singapore', label: 'Singapore', region: 'Singapore' },
  { value: 'Asia/Shanghai', label: 'Shanghai', region: 'China' },
  { value: 'Asia/Tokyo', label: 'Tokyo', region: 'Japan' },
  { value: 'Australia/Sydney', label: 'Sydney', region: 'Australia' },
  { value: 'Pacific/Auckland', label: 'Auckland', region: 'New Zealand' },
]

export const WORLD_CITIES = [
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
  { city: 'Sydney', timeZone: 'Australia/Sydney' },
]

export const DEFAULT_PREFERENCES = {
  hour12: false,
  accent: 'amber',
  zone: 'local',
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const timeFormatters = new Map()
const offsetFormatters = new Map()

function getTimeFormatter(timeZone, hour12) {
  const key = `${timeZone}|${hour12 ? '12' : '24'}`
  let formatter = timeFormatters.get(key)

  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: hour12 ? 'h12' : 'h23',
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      formatter = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: hour12 ? 'h12' : 'h23',
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    }
    timeFormatters.set(key, formatter)
  }

  return formatter
}

function getOffsetFormatter(timeZone) {
  let formatter = offsetFormatters.get(timeZone)

  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'shortOffset',
      })
    } catch {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZoneName: 'shortOffset',
      })
    }
    offsetFormatters.set(timeZone, formatter)
  }

  return formatter
}

/**
 * Returns the clock and calendar values for a given instant in a time zone.
 * All values are already padded and formatted for display.
 */
export function getZonedParts(date, timeZone, hour12) {
  const parts = Object.fromEntries(
    getTimeFormatter(timeZone, hour12)
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  )

  const hourNumber = Number(parts.hour)
  const dayPeriod =
    parts.dayPeriod ?? (hourNumber >= 12 && hourNumber <= 23 ? 'PM' : 'AM')
  const hour24 = hour12
    ? (hourNumber % 12) + (dayPeriod === 'PM' ? 12 : 0)
    : hourNumber
  const year = Number(parts.year)
  const day = Number(parts.day)
  const monthIndex = MONTHS.indexOf(parts.month)

  return {
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
    hour24,
    dayPeriod,
    weekday: parts.weekday,
    month: parts.month,
    monthIndex,
    day,
    year,
  }
}

/** A compact UTC offset such as "UTC+1" or "UTC-5". */
export function getOffsetLabel(date, timeZone) {
  const parts = getOffsetFormatter(timeZone).formatToParts(date)
  const raw =
    parts.find((part) => part.type === 'timeZoneName')?.value ?? 'UTC'

  return raw.replace('GMT', 'UTC')
}

/** Turns an IANA zone like "America/New_York" into "New York". */
export function getZoneCityName(timeZone) {
  const segment = timeZone.split('/').pop() ?? timeZone
  return segment.replaceAll('_', ' ')
}

export function getDateMeta(year, monthIndex, day) {
  const date = new Date(Date.UTC(year, monthIndex, day))
  const startOfYear = Date.UTC(year, 0, 1)
  const dayOfYear = Math.round((date.getTime() - startOfYear) / DAY_MS) + 1
  const isLeapYear =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  const daysInYear = isLeapYear ? 366 : 365

  // ISO 8601 week number: the week containing the first Thursday of the year.
  const weekday = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - weekday)
  const firstThursdayYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const weekNumber = Math.ceil(
    ((date.getTime() - firstThursdayYear.getTime()) / DAY_MS + 1) / 7,
  )

  return { dayOfYear, daysInYear, weekNumber }
}

export function getDayProgress(hour24, minute, second) {
  const elapsedSeconds =
    Number(hour24) * 3600 + Number(minute) * 60 + Number(second)
  return (elapsedSeconds / 86_400) * 100
}

export function readPreferences() {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES

  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!stored || typeof stored !== 'object') return DEFAULT_PREFERENCES

    return {
      hour12:
        typeof stored.hour12 === 'boolean'
          ? stored.hour12
          : DEFAULT_PREFERENCES.hour12,
      accent: THEMES.some((theme) => theme.id === stored.accent)
        ? stored.accent
        : DEFAULT_PREFERENCES.accent,
      zone:
        stored.zone === 'local' ||
        TIMEZONES.some((timezone) => timezone.value === stored.zone)
          ? stored.zone
          : DEFAULT_PREFERENCES.zone,
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}
