import { FaTrash, FaTimes } from "react-icons/fa";

const BulkDeleteBar = ({
  selectedCount,
  entityName = "record",
  onDelete,
  onClear,
  isDeleting = false,
}) => {
  if (!selectedCount || selectedCount <= 0) return null;

  const label = selectedCount === 1 ? entityName : `${entityName}s`;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 shadow-sm dark:border-red-900/50 dark:bg-red-950/40">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-red-600 px-2 text-xs font-bold text-white">
          {selectedCount}
        </span>
        <span className="text-sm font-medium text-red-900 dark:text-red-200">
          {selectedCount} {label} selected
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClear}
          disabled={isDeleting}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <FaTimes className="text-[11px]" />
          Clear
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
        >
          <FaTrash className="text-[11px]" />
          {isDeleting ? "Deleting..." : `Delete Selected (${selectedCount})`}
        </button>
      </div>
    </div>
  );
};

export default BulkDeleteBar;
