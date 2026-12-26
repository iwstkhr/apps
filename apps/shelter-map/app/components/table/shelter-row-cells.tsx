import { ShelterTypeDot } from '~/components/shelter/shelter-type-dot';
import { SHELTER_TYPE_COLUMN_CLASS } from '~/components/table/shelter-table-layout';
import { cn } from '~/lib/cn';
import type { Shelter } from '~/types/shelter';
import {
  getShelterTypeTableLabel,
  SHELTER_TYPE_COLORS,
  shelterTypeKeys,
} from '~/types/shelter-type';

const ADDRESS_CELL_CLASS = 'px-3 py-2 break-words leading-snug';
const NAME_CELL_CLASS = `${ADDRESS_CELL_CLASS} sticky left-0 z-10 font-medium`;
const NAME_CELL_BACKGROUND_CLASS =
  'bg-white group-hover:bg-blue-50 group-odd:bg-white group-even:bg-slate-50 group-even:group-hover:bg-blue-50';
const SHELTER_TYPE_CELL_CLASS = `px-3 py-2 ${SHELTER_TYPE_COLUMN_CLASS}`;

export function ShelterTableCells({ shelter, selected }: { shelter: Shelter; selected: boolean }) {
  return (
    <>
      <div
        className={cn(NAME_CELL_CLASS, selected ? 'bg-blue-100' : NAME_CELL_BACKGROUND_CLASS)}
        role="cell"
      >
        {shelter.name}
      </div>
      <div className={ADDRESS_CELL_CLASS} role="cell">
        {shelter.address}
      </div>
      {shelterTypeKeys.map((key) => (
        <div key={key} className={SHELTER_TYPE_CELL_CLASS} role="cell">
          {shelter.type[key] ? (
            <span
              className="app-content-ready"
              style={{ '--type-color': SHELTER_TYPE_COLORS[key] } as React.CSSProperties}
            />
          ) : (
            <span className="app-content-not-ready" />
          )}
        </div>
      ))}
    </>
  );
}

export function ShelterCardCells({ shelter }: { shelter: Shelter }) {
  const designatedTypes = shelterTypeKeys.filter((key) => shelter.type[key]);

  return (
    <>
      <div className="font-medium leading-snug text-slate-900" role="cell">
        {shelter.name}
      </div>
      <div className="mt-0.5 text-xs leading-snug text-slate-600" role="cell">
        {shelter.address}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1" role="cell">
        {designatedTypes.length > 0 ? (
          designatedTypes.map((key) => (
            <span
              key={key}
              className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
            >
              <ShelterTypeDot typeKey={key} />
              {getShelterTypeTableLabel(key)}
            </span>
          ))
        ) : (
          <span className="text-[11px] text-slate-400">指定なし</span>
        )}
      </div>
    </>
  );
}
