type Props = { color: string; label: string; count?: number; core?: boolean };

export function ItemSlot({ color, label, count, core = false }: Props) {
  return (
    <div className="item-row">
      <div className="item-slot" data-core={core ? 'true' : 'false'}>
        <span className="item-block" aria-hidden="true" style={{ background: color }} />
        {count !== undefined && <span className="item-count">{count}</span>}
      </div>
      <span className="item-label">{label}</span>
    </div>
  );
}
