import { useState } from 'react';
import type { AdminChartsData } from '../../types/audit';

interface AdminChartsProps {
  charts: AdminChartsData;
}

export function AdminCharts({ charts }: AdminChartsProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const maxDaily = Math.max(1, ...charts.dailyAudits.map((d) => d.audits));
  const totalDailyAudits = charts.dailyAudits.reduce((s, d) => s + d.audits, 0);
  const maxType = Math.max(1, ...charts.byBusinessType.map((t) => t.audits));
  const maxSource = Math.max(1, ...charts.bySource.map((s) => s.audits));
  const maxScoreCount = Math.max(1, ...charts.scoreDistribution.map((b) => b.count));

  const activeDay = hoveredDay
    ? charts.dailyAudits.find((d) => d.date === hoveredDay) ?? null
    : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Audits per day (last 14 days) */}
      <section className="animate-rise border border-border-strong bg-surface p-5 sm:p-6 lg:col-span-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-hair pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink">
              Audits per day
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Last 14 days · Completed audits and captured leads
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-ink-secondary">
            {activeDay ? (
              <span className="font-medium text-ink tabular-nums">
                {activeDay.label}: {activeDay.audits} {activeDay.audits === 1 ? 'audit' : 'audits'}, {activeDay.leads} {activeDay.leads === 1 ? 'lead' : 'leads'}
              </span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-border-strong" aria-hidden="true" />
                  <span>Audits</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-accent" aria-hidden="true" />
                  <span>Captured leads</span>
                </span>
              </>
            )}
          </div>
        </div>

        {totalDailyAudits === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center text-center">
            <p className="font-display text-base font-medium text-ink">No daily activity yet</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
              Completed audits from the last 14 days will appear here as soon as owners finish the questions.
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid h-44 grid-cols-14 items-end gap-1.5 sm:gap-2">
              {charts.dailyAudits.map((day, idx) => {
                const auditHeightPct = day.audits > 0 ? Math.max(8, (day.audits / maxDaily) * 100) : 0;
                const leadHeightPct =
                  day.leads > 0 ? Math.max(8, (day.leads / maxDaily) * 100) : 0;
                const isHovered = hoveredDay === day.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => setHoveredDay(day.date)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onFocus={() => setHoveredDay(day.date)}
                    onBlur={() => setHoveredDay(null)}
                    aria-label={`${day.label}: ${day.audits} audits, ${day.leads} leads`}
                    className="group flex h-full flex-col items-center justify-end focus:outline-none"
                  >
                    <span className="relative flex h-full w-full items-end justify-center">
                      {day.audits > 0 ? (
                        <span
                          className={`relative block w-full max-w-[30px] origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isHovered ? 'bg-ink-secondary/40' : 'bg-border-strong'
                          }`}
                          style={{
                            height: `${auditHeightPct}%`,
                            transitionDelay: `${idx * 18}ms`,
                          }}
                        >
                          {day.leads > 0 && (
                            <span
                              className="absolute inset-x-0 bottom-0 block bg-accent"
                              style={{ height: `${Math.min(100, (leadHeightPct / auditHeightPct) * 100)}%` }}
                            />
                          )}
                        </span>
                      ) : (
                        <span className="block h-[2px] w-full max-w-[30px] bg-border-hair" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
              <span>{charts.dailyAudits[0]?.label}</span>
              <span>{charts.dailyAudits[6]?.label}</span>
              <span>{charts.dailyAudits[13]?.label}</span>
            </div>
          </div>
        )}
      </section>

      {/* Leads by business type */}
      <section
        className="animate-rise border border-border-strong bg-surface p-5 sm:p-6 lg:col-span-4"
        style={{ animationDelay: '60ms' }}
      >
        <h3 className="border-b border-border-hair pb-3 font-display text-lg font-semibold tracking-[-0.015em] text-ink">
          By business type
        </h3>

        {charts.byBusinessType.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-ink">No business data yet</p>
            <p className="mt-1 text-xs text-ink-muted">Audits group by type here.</p>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {charts.byBusinessType.map((item) => {
              const auditWidth = Math.max(4, (item.audits / maxType) * 100);
              const leadWidth = item.leads > 0 ? Math.max(4, (item.leads / maxType) * 100) : 0;
              return (
                <li key={item.id}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-ink">{item.label}</span>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {item.leads} lead{item.leads === 1 ? '' : 's'} / {item.audits}
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-2 w-full bg-surface-muted">
                    <div
                      className="h-full origin-left bg-border-strong transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ width: `${auditWidth}%` }}
                    />
                    {leadWidth > 0 && (
                      <div
                        className="absolute inset-y-0 left-0 bg-accent"
                        style={{ width: `${leadWidth}%` }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Leads by source */}
      <section
        className="animate-rise border border-border-strong bg-surface p-5 sm:p-6 lg:col-span-4"
        style={{ animationDelay: '110ms' }}
      >
        <h3 className="border-b border-border-hair pb-3 font-display text-lg font-semibold tracking-[-0.015em] text-ink">
          By source
        </h3>

        {charts.bySource.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-ink">No sources tracked yet</p>
            <p className="mt-1 text-xs text-ink-muted">
              Share links with ?source=whatsapp or ?source=status.
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {charts.bySource.map((item) => {
              const auditWidth = Math.max(4, (item.audits / maxSource) * 100);
              const leadWidth = item.leads > 0 ? Math.max(4, (item.leads / maxSource) * 100) : 0;
              return (
                <li key={item.id}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-ink">{item.label}</span>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {item.leads} lead{item.leads === 1 ? '' : 's'} / {item.audits}
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-2 w-full bg-surface-muted">
                    <div
                      className="h-full origin-left bg-border-strong"
                      style={{ width: `${auditWidth}%` }}
                    />
                    {leadWidth > 0 && (
                      <div
                        className="absolute inset-y-0 left-0 bg-accent"
                        style={{ width: `${leadWidth}%` }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Score distribution */}
      <section
        className="animate-rise border border-border-strong bg-surface p-5 sm:p-6 lg:col-span-4"
        style={{ animationDelay: '160ms' }}
      >
        <h3 className="border-b border-border-hair pb-3 font-display text-lg font-semibold tracking-[-0.015em] text-ink">
          Score distribution
        </h3>

        {charts.scoreDistribution.every((b) => b.count === 0) ? (
          <div className="flex h-40 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-ink">No scores recorded yet</p>
            <p className="mt-1 text-xs text-ink-muted">Buckets appear from 0 to 100.</p>
          </div>
        ) : (
          <div className="mt-5 grid h-40 grid-cols-5 items-end gap-2.5">
            {charts.scoreDistribution.map((bucket, idx) => {
              const barPct =
                bucket.count > 0 ? Math.max(10, (bucket.count / maxScoreCount) * 82) : 0;
              const barColor =
                idx <= 1 ? 'bg-risk' : idx <= 3 ? 'bg-warn' : 'bg-accent';
              return (
                <div key={bucket.label} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-[11px] font-medium text-ink-secondary tabular-nums">
                    {bucket.count}
                  </span>
                  <div className="flex h-full w-full items-end">
                    {bucket.count > 0 ? (
                      <div
                        className={`w-full ${barColor}`}
                        style={{ height: `${barPct}%` }}
                      />
                    ) : (
                      <div className="h-[2px] w-full bg-border-hair" />
                    )}
                  </div>
                  <span className="whitespace-nowrap text-[10px] text-ink-muted tabular-nums">
                    {bucket.label.replace(' to ', '-')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
