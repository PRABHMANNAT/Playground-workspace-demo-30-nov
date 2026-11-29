"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { PersonAvatar } from "@/components/playground/person-avatar"
import { candidates, demoScanTesters, specialists } from "@/lib/playground/founder-demo-fixtures"
import { SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import styles from "./founder-demo.module.css"

const todayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" })
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" })
const dayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
const shortDayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })
const timeFormat = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" })
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const
const meetUrl = "https://playground-meet.vercel.app/"

const sampleMeetings = [
  { time: "09:00", title: "Prototype setup review", ...demoScanTesters[0], role: demoScanTesters[0].background },
  { time: "15:00", title: "Pilot readiness call", ...candidates[0] },
] as const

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
  const tomorrow = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1))
  const planned = state.calls.map((call) => {
    const specialist = specialists.find(({ role }) => role === call.specialistRole)
    return {
      date: call.date, time: call.time, title: specialist?.topic ?? "Expert introduction",
      name: specialist?.name ?? "Expert connection", avatar: specialist?.avatar, role: call.specialistRole,
    }
  })
  const meetings = [...sampleMeetings.map((meeting) => ({ ...meeting, date: tomorrow })), ...planned]
  const entries = meetings
    .filter((meeting) => selected ? meeting.date === selectedKey : new Date(`${meeting.date}T${meeting.time}`) >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  function moveMonth(amount: number) {
    setSelected(new Date(year, month + amount, 1))
  }

  return (
    <section className={`${styles.panel} ${styles.homeCard}`} aria-label="Calendar">
      <SectionHeading title="Calendar" description="Demo agenda" icon={CalendarDays} action={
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
              const hasEvent = meetings.some(({ date: meetingDate }) => meetingDate === key)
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
          <h3 aria-live="polite">{selected ? shortDayFormat.format(date) + " meetings" : "Upcoming meetings"}</h3>
          {entries.length ? (
            <ul>
              {entries.map(({ date: day, time, name, title, role, avatar }) => {
                const dateTime = `${day}T${time}`
                const start = new Date(dateTime)
                return (
                  <li key={dateTime + title}>
                    <a href={meetUrl}>
                      <PersonAvatar avatar={avatar} size={30} />
                      <div>
                        <strong>{title}</strong>
                        <small>{name} · {role}</small>
                        <time dateTime={dateTime}>{shortDayFormat.format(start)} · {timeFormat.format(start)}</time>
                      </div>
                      <ArrowUpRight size={13} aria-hidden="true" />
                      <span className="sr-only">Open in Playground Meet</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          ) : <p>{selected ? "No meetings scheduled for this day." : "No upcoming meetings."}</p>}
        </div>
      </div>
    </section>
  )
}
