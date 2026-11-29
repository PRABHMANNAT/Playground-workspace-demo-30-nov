"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import styles from "./founder-demo.module.css"

const todayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" })
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" })
const dayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
const shortDayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

const checkpoints = [
  { time: "09:00", name: "Review the setup assumption", context: "Validation agent · Demo checkpoint", href: routes.agent },
  { time: "15:00", name: "Review the pilot audience", context: "Pilot recruitment · Demo checkpoint", href: routes.pilots },
]

function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-")
}

function useToday() {
  const [today, setToday] = useState<Date | null>(null)
  useEffect(() => setToday(new Date()), [])
  return today
}

export function DashboardDate() {
  const today = useToday()
  return <p className={styles.dashboardDate}>{today && <time dateTime={dayKey(today)}>{todayFormat.format(today)}</time>}</p>
}

export function DashboardCalendar() {
  const { state } = useFounderDemo()
  const today = useToday()
  const [selected, setSelected] = useState<Date | null>(null)
  const date = selected ?? today

  if (!date || !today) {
    return <section className={`${styles.panel} ${styles.homeCard}`} aria-label="Calendar">
      <SectionHeading title="Calendar" icon={CalendarDays} />
    </section>
  }

  const year = date.getFullYear()
  const month = date.getMonth()
  const first = new Date(year, month, 1)
  const pad = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const gridDays = Array.from({ length: Math.ceil((pad + daysInMonth) / 7) * 7 }, (_, index) =>
    new Date(year, month, 1 - pad + index))
  const selectedKey = dayKey(date)
  const todayKey = dayKey(today)
  const planned = state.calls.filter(({ date: day }) => day === selectedKey)
    .map((call) => ({ time: call.time, name: call.specialistRole, context: "Expert connection · Demo call", href: routes.connections + "#calls" }))
  const entries = [...(selectedKey === todayKey ? checkpoints : []), ...planned].sort((a, b) => a.time.localeCompare(b.time))

  function moveMonth(amount: number) {
    setSelected(new Date(year, month + amount, 1))
  }

  return (
    <section className={`${styles.panel} ${styles.homeCard}`} aria-label="Calendar">
      <SectionHeading title="Calendar" icon={CalendarDays} action={
        <div className={styles.calendarControls}>
          <button type="button" className={styles.miniButton} onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeft size={16} aria-hidden="true" /></button>
          <button type="button" className={styles.miniButton} onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      } />
      <div className={styles.calendarSplit}>
        <div className={styles.monthCalendar}>
          <div className={styles.monthHeading}>
            <strong aria-live="polite">{monthFormat.format(date)}</strong>
            <button type="button" onClick={() => setSelected(null)}>Today</button>
          </div>
          <div className={styles.calendarGrid}>
            {weekdays.map((day) => <span key={day} aria-label={day}>{day.charAt(0)}</span>)}
            {gridDays.map((day) => {
              const key = dayKey(day)
              const hasEvent = key === todayKey || state.calls.some(({ date: plannedDate }) => plannedDate === key)
              return (
                <button type="button" key={key} data-outside={day.getMonth() !== month} data-events={hasEvent}
                  aria-label={dayFormat.format(day) + (hasEvent ? ", agenda items" : "")} aria-pressed={key === selectedKey}
                  aria-current={key === todayKey ? "date" : undefined} onClick={() => setSelected(day)}>
                  {day.getDate()}
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.dayAgenda}>
          <h3 aria-live="polite">{selectedKey === todayKey ? "Today · " : ""}{shortDayFormat.format(date)}</h3>
          {entries.length ? (
            <ul>
              {entries.map(({ time, name, context, href }) => <li key={time + name}>
                <time dateTime={selectedKey + "T" + time}>{time}</time>
                <Link href={href}><strong>{name}</strong><small>{context}</small></Link>
              </li>)}
            </ul>
          ) : <p>No demo items for this day.</p>}
        </div>
      </div>
    </section>
  )
}
