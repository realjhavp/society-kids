"use client";

import { useState } from "react";

export type ReminderItem = { key: string; child: string; detail: string; amount: string; href: string };

/** Walks the coach through every unpaid parent: open WhatsApp, come back, next. */
export function ReminderRunner({ items }: { items: ReminderItem[] }) {
  const [i, setI] = useState(-1);
  const [opened, setOpened] = useState(false);

  if (items.length === 0) return null;
  if (i === -1) {
    return (
      <button type="button" onClick={() => setI(0)} className="btn-whatsapp w-full py-4 text-base">
        ▶️ Send all {items.length} reminders, one by one
      </button>
    );
  }
  if (i >= items.length) {
    return (
      <div className="card space-y-2 bg-green-50 text-center ring-green-200">
        <p className="text-4xl">🎉</p>
        <p className="font-display text-xl font-semibold text-green-900">All {items.length} reminders sent</p>
        <button type="button" onClick={() => { setI(-1); setOpened(false); }} className="text-sm font-semibold text-green-800">Done</button>
      </div>
    );
  }
  const it = items[i];
  return (
    <div className="card space-y-3 ring-2 ring-green-400">
      <div className="flex items-center justify-between text-sm font-semibold text-stone-500">
        <span>Reminder {i + 1} of {items.length}</span>
        <button type="button" onClick={() => { setI(-1); setOpened(false); }} className="min-h-10 px-2">Stop</button>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-stone-100">
        <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${(i / items.length) * 100}%` }} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold">{it.child}</p>
          <p className="truncate text-sm text-stone-500">{it.detail}</p>
        </div>
        <p className="shrink-0 font-semibold">{it.amount}</p>
      </div>
      {!opened ? (
        <a href={it.href} target="_blank" rel="noreferrer" onClick={() => setOpened(true)} className="btn-whatsapp w-full py-3.5 text-base">Open WhatsApp</a>
      ) : (
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <a href={it.href} target="_blank" rel="noreferrer" className="btn-secondary">Again</a>
          <button type="button" onClick={() => { setI(i + 1); setOpened(false); }} className="btn-primary">
            {i + 1 < items.length ? "Sent. Next parent →" : "Sent. Finish"}
          </button>
        </div>
      )}
    </div>
  );
}
