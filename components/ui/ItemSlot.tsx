type Props = { color: string; label: string; count?: number; core?: boolean };

export function ItemSlot({ color, label, count, core = false }: Props) {
  return (
    <div className="item-row">
      <div className="item-slot" data-core={core ? 'true' : 'false'}>
        <span className="item-block" aria-hidden="true" style={{ background: color }} />
        {count !== undefined && (
          <span className="item-count" aria-hidden="true">
            {count}
          </span>
        )}
      </div>
      <span className="item-label">
        {label}
        {count !== undefined && <span className="sr-only">{`, ${count} ${count === 1 ? 'year' : 'years'}`}</span>}
        {core && <span className="sr-only">, core skill</span>}
      </span>
    </div>
  );
}
