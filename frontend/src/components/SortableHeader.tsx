import { ArrowDownUp } from 'lucide-react';

export function SortableHeader({
  label,
  field,
  sortBy,
  sortOrder,
  onSort,
}: {
  label: string;
  field: string;
  sortBy: string;
  sortOrder: string;
  onSort: (field: string) => void;
}) {
  return (
    <button className="sort-button" onClick={() => onSort(field)} type="button">
      {label}
      <ArrowDownUp size={14} />
      {sortBy === field ? sortOrder.toUpperCase() : ''}
    </button>
  );
}
