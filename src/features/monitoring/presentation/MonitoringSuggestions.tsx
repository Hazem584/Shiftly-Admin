import type { User } from "../../users/domain/models";

export function MonitoringSuggestions({
  matches,
  onSelect,
}: {
  matches: User[];
  onSelect: (user: User) => void;
}) {
  if (matches.length === 0) return null;
  return (
    <ul className="monitor-suggestions" role="listbox">
      {matches.map((u) => (
        <li key={u.id}>
          <button
            type="button"
            className="text-button"
            onClick={() => onSelect(u)}
          >
            {u.fullName || u.email || u.id}
            {u.email && u.fullName ? ` (${u.email})` : ""}
          </button>
        </li>
      ))}
    </ul>
  );
}
