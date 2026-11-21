"use client";

import { useState, useCallback, useRef, useEffect } from "react";

const DEFAULT_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const SERIF = "font-['Cormorant_Garamond',Georgia,serif]";
const SANS = "font-['DM_Sans',system-ui,sans-serif]";

function randomTime(startHour = 6, endHour = 18) {
  const h = Math.floor(Math.random() * (endHour - startHour) + startHour);
  const m = Math.floor(Math.random() * 4) * 15;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function makeSlot() {
  const from = randomTime(7, 16);
  const to = randomTime(parseInt(from) + 1, 20);
  return { id: crypto.randomUUID(), from, to };
}

function TimeBox({ label, value, onChange }) {
  return (
    <label className="flex min-w-[8.5rem] flex-1 cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-black px-3.5 py-2.5 transition-colors duration-200 focus-within:border-white/50 hover:border-white/25">
      <span
        className={`${SANS} flex-shrink-0 text-[0.6rem] font-normal uppercase tracking-[0.18em] text-white/40`}
      >
        {label}
      </span>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${SANS} w-full cursor-pointer bg-transparent p-0 text-sm font-light text-white outline-none [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:hidden`}
      />
    </label>
  );
}

export default function WeekScheduler({
  days = DEFAULT_DAYS,
  dayInitials = ["M", "T", "W", "T", "F", "S", "S"],
  title = "Schedule",
  subtitle = "Set the hours you are available each day",
  closedLabel = "Closed",
  slotSingular = "slot",
  slotPlural = "slots",
  fromLabel = "From",
  toLabel = "To",
  addLabel = "Add slot",
  removeLabel = "Remove slot",
  className = "",
}) {
  const [schedule, setSchedule] = useState(() =>
    Object.fromEntries(days.map((d) => [d, { enabled: false, slots: [] }])),
  );
  const [removing, setRemoving] = useState({});
  const timers = useRef(new Set());

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const toggleDay = useCallback((day) => {
    setSchedule((prev) => {
      const cur = prev[day];
      const nextEnabled = !cur.enabled;
      return {
        ...prev,
        [day]: {
          enabled: nextEnabled,
          slots:
            nextEnabled && cur.slots.length === 0 ? [makeSlot()] : cur.slots,
        },
      };
    });
  }, []);

  const addSlot = useCallback((day) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], slots: [...prev[day].slots, makeSlot()] },
    }));
  }, []);

  const removeSlot = useCallback((day, id) => {
    setRemoving((prev) => ({ ...prev, [id]: true }));
    const t = setTimeout(() => {
      timers.current.delete(t);
      setSchedule((prev) => ({
        ...prev,
        [day]: {
          ...prev[day],
          slots: prev[day].slots.filter((s) => s.id !== id),
        },
      }));
      setRemoving((prev) => {
        const n = { ...prev };
        delete n[id];
        return n;
      });
    }, 220);
    timers.current.add(t);
  }, []);

  const updateSlot = useCallback((day, id, field, value) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.map((s) =>
          s.id === id ? { ...s, [field]: value } : s,
        ),
      },
    }));
  }, []);

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400&family=DM+Sans:wght@300;400&display=swap');`}</style>

      <div
        className={`flex min-h-dvh w-full items-center justify-center bg-black px-4 py-10 sm:px-6 sm:py-16 ${className}`}
      >
        <div className="w-full max-w-[34rem]">
          <header className="mb-10 sm:mb-14">
            <div className="mb-6 flex flex-wrap gap-1.5">
              {dayInitials.map((d, i) => {
                const on = schedule[days[i]]?.enabled;
                return (
                  <div
                    key={i}
                    className={`${SANS} flex h-6 w-6 items-center justify-center rounded-full border text-[0.55rem] transition-colors duration-300 ${on
                        ? "border-white bg-white text-black"
                        : "border-white/15 text-white/30"
                      }`}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
            <h2
              className={`${SERIF} m-0 text-5xl font-light leading-[0.95] tracking-tight text-white sm:text-6xl`}
            >
              {title}
            </h2>
            <p
              className={`${SANS} mt-4 text-sm font-light tracking-wide text-white/40`}
            >
              {subtitle}
            </p>
          </header>

          <div className="flex flex-col gap-2.5">
            {days.map((day, di) => {
              const { enabled, slots } = schedule[day];
              return (
                <div
                  key={day}
                  className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${enabled
                      ? "border-white/30 bg-white/[0.04]"
                      : "border-white/10 bg-white/[0.015] hover:border-white/20"
                    }`}
                >
                  <h3 className="m-0 font-normal">
                    <button
                      type="button"
                      aria-expanded={enabled}
                      onClick={() => toggleDay(day)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/60 sm:px-6 sm:py-5"
                    >
                      <span className="flex items-baseline gap-3 sm:gap-4">
                        <span
                          className={`${SANS} min-w-[1.25rem] text-[0.6rem] tracking-[0.18em] transition-colors duration-300 ${enabled ? "text-white/80" : "text-white/20"
                            }`}
                        >
                          {String(di + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`${SERIF} text-2xl font-light tracking-tight transition-colors duration-300 sm:text-[1.7rem] ${enabled ? "text-white" : "text-white/45"
                            }`}
                        >
                          {day}
                        </span>
                      </span>

                      <span className="flex items-center gap-4">
                        <span
                          className={`${SANS} hidden text-[0.6rem] uppercase tracking-[0.18em] transition-colors duration-300 sm:block ${enabled ? "text-white/60" : "text-white/25"
                            }`}
                        >
                          {enabled
                            ? `${slots.length} ${slots.length === 1 ? slotSingular : slotPlural}`
                            : closedLabel}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-300 ${enabled ? "bg-white" : "bg-white/10"
                            }`}
                        >
                          <span
                            className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full transition-all duration-300 ${enabled
                                ? "translate-x-5 bg-black"
                                : "translate-x-0 bg-white"
                              }`}
                          />
                        </span>
                      </span>
                    </button>
                  </h3>

                  <div
                    className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${enabled
                        ? "visible grid-rows-[1fr] opacity-100"
                        : "invisible grid-rows-[0fr] opacity-0"
                      }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="flex flex-col gap-2.5 px-5 pb-5 sm:px-6">
                        <div className="mb-1 h-px bg-white/10" />

                        {slots.map((slot) => (
                          <div
                            key={slot.id}
                            className={`flex flex-wrap items-center gap-2 transition-all duration-200 ${removing[slot.id]
                                ? "-translate-x-2 opacity-0"
                                : "translate-x-0 opacity-100"
                              }`}
                          >
                            <TimeBox
                              label={fromLabel}
                              value={slot.from}
                              onChange={(v) =>
                                updateSlot(day, slot.id, "from", v)
                              }
                            />

                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              className="hidden flex-shrink-0 text-white/30 min-[420px]:block"
                              aria-hidden="true"
                            >
                              <path
                                d="M2 7h10M8 3l4 4-4 4"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>

                            <TimeBox
                              label={toLabel}
                              value={slot.to}
                              onChange={(v) =>
                                updateSlot(day, slot.id, "to", v)
                              }
                            />

                            <button
                              type="button"
                              onClick={() => removeSlot(day, slot.id)}
                              aria-label={removeLabel}
                              className="group ml-auto flex-shrink-0 cursor-pointer rounded-lg border-none bg-transparent p-2 outline-none focus-visible:ring-1 focus-visible:ring-white/60"
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 14 14"
                                fill="none"
                                className="text-white/30 transition-colors duration-200 group-hover:text-white"
                                aria-hidden="true"
                              >
                                <path
                                  d="M2 2l10 10M12 2L2 12"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addSlot(day)}
                          className={`${SANS} mt-1 inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-xs font-light tracking-wide text-white/50 outline-none transition-colors duration-200 hover:border-white/40 hover:text-white focus-visible:border-white/60 focus-visible:text-white`}
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M6 1v10M1 6h10"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            />
                          </svg>
                          {addLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}