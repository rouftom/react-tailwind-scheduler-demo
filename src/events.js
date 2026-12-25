/**
 * Demo dataset.
 *
 * It deliberately covers the cases that broke v2: an event longer than an hour,
 * transitive overlaps, an all-day event and an event crossing midnight. Every
 * event carries a description and attendees to feed the detail panel, the menu
 * and the stacked avatars.
 *
 * Dates are anchored on the current day so the events and the "now" line show
 * up whenever the demo is opened, not only during one week of 2026.
 */
const people = {
  murphy: { name: 'Shaun Murphy', color: '#f28f6a' },
  brown: { name: 'Claire Brown', color: '#60a5fa' },
  diallo: { name: 'Aïssa Diallo', color: '#a78bfa' },
  hary: { name: 'Menlendez Hary', color: '#0ea5e9' },
  mayer: { name: 'Kristina Mayer', color: '#16a34a' },
  lee: { name: 'Min-jun Lee', color: '#db2777' }
}

const pad = value => String(value).padStart(2, '0')

/** `yyyy-MM-dd` for today plus `offset` days. */
const day = offset => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const events = [
  {
    id: 'consult-1',
    title: 'Consultation',
    start: `${day(0)}T09:00:00`,
    end: `${day(0)}T10:30:00`,
    groupLabel: 'Dr Murphy',
    color: '#f28f6a',
    attendees: [people.murphy, people.mayer],
    meta: {
      description:
        'Post-op follow-up: scar check, blood pressure and prescription.'
    }
  },
  {
    id: 'visite-1',
    title: 'Home visit',
    start: `${day(0)}T09:30:00`,
    end: `${day(0)}T12:00:00`,
    groupLabel: 'Dr Murphy',
    color: '#60a5fa',
    attendees: [people.brown, people.diallo, people.lee],
    meta: {
      description: 'Round of three patients at home, sampling kit on board.'
    }
  },
  {
    id: 'staff',
    title: 'Team meeting',
    start: `${day(0)}T10:45:00`,
    end: `${day(0)}T11:15:00`,
    groupLabel: 'Team',
    color: '#a78bfa',
    attendees: [people.brown, people.diallo, people.hary, people.mayer],
    meta: { description: 'Weekly sync: schedule, on-call shifts and incidents.' }
  },
  {
    id: 'ferie',
    title: 'Public holiday',
    start: day(1),
    allDay: true,
    color: '#16a34a',
    meta: { description: 'Practice closed, phone on-call only.' }
  },
  {
    id: 'astreinte',
    title: 'Night shift',
    start: `${day(2)}T22:00:00`,
    end: `${day(3)}T02:00:00`,
    groupLabel: 'Dr Diallo',
    color: '#0ea5e9',
    attendees: [people.diallo, people.lee],
    meta: { description: 'Paediatric emergencies, Dr Hary takes over at 2 AM.' }
  },
  {
    id: 'formation',
    title: 'MUI v9 to Tailwind workshop',
    start: `${day(-1)}T14:00:00`,
    end: `${day(-1)}T17:00:00`,
    groupLabel: 'Team',
    color: '#f59e0b',
    attendees: [people.brown, people.hary, people.mayer],
    meta: {
      description:
        'Migrating tokens, components and tests, room 2, video call open.'
    }
  },
  {
    id: 'bilan',
    title: 'Quarterly review',
    start: `${day(7)}T10:00:00`,
    end: `${day(7)}T11:00:00`,
    groupLabel: 'Management',
    color: '#e11d48',
    attendees: [people.murphy, people.hary],
    meta: {
      description: 'Metrics review and budget for the first quarter.'
    }
  }
]
