/** Technologies as small cyan chips. */
export function TechList({ items }: { items: readonly string[] }) {
  return (
    <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-[rgba(94,231,255,0.25)] px-2.5 py-0.5 text-[11.5px] text-[rgba(94,231,255,0.85)]">
          {item}
        </li>
      ))}
    </ul>
  );
}
