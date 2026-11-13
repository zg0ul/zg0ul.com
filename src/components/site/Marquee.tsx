// Infinite tag rows (CSS animation); each row is rendered twice for a seamless loop.
export default function Marquee({ rows }: { rows: string[][] }) {
  return (
    <div>
      {rows.map((row, i) => (
        <div key={i} className="mq-wrap">
          <div className={i % 2 ? "mq rev" : "mq"}>
            {[...row, ...row].map((t, j) => (
              <span
                key={j}
                className="tag"
                aria-hidden={j >= row.length || undefined}
              >
                <b className="bg-neon size-1.5 rounded-full opacity-70" />
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
