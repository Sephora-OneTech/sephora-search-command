import { useState, type ReactNode } from 'react';

export const C = { ink: '#0a0a0a', accent: '#C8102E', grey: '#8f8f8f', light: '#cfcfcf', ok: '#1f6b3a', ai: '#1f5fbf', line: '#e6e6e6' };

export const axisProps = { tick: { fontSize: 12, fill: '#646464' }, axisLine: { stroke: '#e6e6e6' }, tickLine: false } as const;
export const tooltipStyle = { contentStyle: { borderRadius: 8, border: '1px solid #e6e6e6', fontSize: 13, boxShadow: '0 6px 18px rgba(0,0,0,.08)' } } as const;

/** Chart with an accessible "Table" toggle (spec §7: every chart has a table toggle). */
export function ChartFrame({ children, columns, rows, height = 260, extra }: {
  children: ReactNode; columns: string[]; rows: (string | number)[][]; height?: number; extra?: ReactNode;
}) {
  const [mode, setMode] = useState<'chart' | 'table'>('chart');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>{extra}</div>
        <div className="seg-mini" role="group" aria-label="View as">
          <button type="button" aria-pressed={mode === 'chart'} onClick={() => setMode('chart')}>Chart</button>
          <button type="button" aria-pressed={mode === 'table'} onClick={() => setMode('table')}>Table</button>
        </div>
      </div>
      {mode === 'chart' ? (
        <div style={{ width: '100%', height }}>{children}</div>
      ) : (
        <div className="scroll-x" style={{ maxHeight: height + 40, overflowY: 'auto' }}>
          <table className="matrix">
            <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="num">{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {items.map(i => (
        <span key={i.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
          <span style={{ width: 14, height: 0, borderTop: `2.5px ${i.dashed ? 'dashed' : 'solid'} ${i.color}` }} />{i.label}
        </span>
      ))}
    </div>
  );
}
