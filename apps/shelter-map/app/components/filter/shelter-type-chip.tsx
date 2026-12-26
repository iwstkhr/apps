import { ShelterTypeDot } from '~/components/shelter/shelter-type-dot';
import { cn } from '~/lib/cn';
import {
  getShelterTypeTableLabel,
  SHELTER_TYPE_COLORS,
  type ShelterTypeKey,
} from '~/types/shelter-type';

/** A selected chip takes its type's color as a thick outline and a light tint. */
function getSelectedStyle(typeKey: ShelterTypeKey): React.CSSProperties {
  const color = SHELTER_TYPE_COLORS[typeKey];
  return {
    borderColor: color,
    boxShadow: `inset 0 0 0 1px ${color}`,
    backgroundColor: `${color}1f`,
  };
}

export function ShelterTypeChip({
  typeKey,
  selected,
  onToggle,
}: {
  typeKey: ShelterTypeKey;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs font-medium whitespace-nowrap text-slate-800 transition-colors sm:text-sm',
        !selected && 'border-slate-300 hover:border-slate-400 hover:bg-slate-100',
      )}
      style={selected ? getSelectedStyle(typeKey) : undefined}
    >
      <ShelterTypeDot typeKey={typeKey} className={selected ? 'size-2.5' : undefined} />
      {getShelterTypeTableLabel(typeKey)}
    </button>
  );
}
