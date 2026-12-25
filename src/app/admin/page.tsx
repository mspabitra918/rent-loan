"use client";

import Link from "next/link";
import { CallButton } from "@/components/admin/CallButton";
import { Loaded, PageHead } from "@/components/admin/ui";
import { useLoad } from "@/lib/admin";
import { duration, humanize, money, shortDateTime } from "@/lib/format";
import type { Queue, QueueItem } from "@/lib/types";

const LATE_AFTER_SECONDS = 300;

function Item({ item, now }: { item: QueueItem; now: boolean }) {
  const late = item.waitingSeconds > LATE_AFTER_SECONDS;
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 sm:px-5 sm:grid-cols-[11rem_1fr_auto]">
      <p className="col-span-2 font-display text-lg leading-tight font-bold sm:col-span-1">
        {now ? (
          <span className={late ? "text-danger" : undefined}>
            {duration(item.waitingSeconds)}
            <span className="block font-sans text-sm font-normal">
              {item.verificationChoice === "call_now"
                ? "Asked for a call now"
                : "Asked for 5 minutes"}
            </span>
          </span>
        ) : (
          shortDateTime(item.callbackAt, item.timezone)
        )}
      </p>
      <div className="min-w-0">
        <Link href={`/admin/leads/${item.id}`} className="link font-semibold">
          {item.firstName} {item.lastName}
        </Link>
        <p className="text-sm text-ink-soft">
          {money(item.loanAmount)}, {item.state}, {humanize(item.angle)} ad.{" "}
          {item.reference}
        </p>
      </div>
      <CallButton leadId={item.id} />
    </li>
  );
}

function List({
  title,
  items,
  now,
}: {
  title: string;
  items: QueueItem[];
  now: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-cell border border-line bg-white">
      <h2 className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 text-[1.0625rem] sm:px-5">
        {title}
        <span
          className={`min-w-7 rounded-full px-2 py-0.5 text-center font-sans text-sm tabular-nums ${now && items.length > 0 ? "bg-accent text-ink" : "bg-line text-ink"}`}
        >
          {items.length}
        </span>
      </h2>
      {items.length === 0 ? (
        <p className="px-4 py-14 text-center text-ink-soft">
          {now ? "Nobody is waiting for a call." : "No callbacks are booked."}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <Item key={item.id} item={item} now={now} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function QueuePage() {
  const load = useLoad<Queue>("queue", 10_000);
  return (
    <>
      <PageHead title="Call queue">
        <p className="text-sm text-ink-soft">Updates every 10 seconds</p>
      </PageHead>
      <Loaded load={load}>
        {(queue) => (
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <List title="Call now" items={queue.callNow} now />
            <List
              title="Callbacks, in the applicant's time"
              items={queue.callbacks}
              now={false}
            />
          </div>
        )}
      </Loaded>
    </>
  );
}
