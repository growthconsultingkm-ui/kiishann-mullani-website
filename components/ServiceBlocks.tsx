export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div data-reveal>
      <h2 className="kicker mb-5 text-muted">{title}</h2>
      {children}
    </div>
  );
}

export function List({ items, negative }: { items: readonly string[]; negative?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-lg leading-snug text-ink/85">
          <span aria-hidden className={`mt-[0.7em] h-[1.5px] w-4 shrink-0 ${negative ? "bg-ink/35" : "bg-accent"}`} />
          {item}
        </li>
      ))}
    </ul>
  );
}
