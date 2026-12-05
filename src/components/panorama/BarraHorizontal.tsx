import type { ReactElement } from "react";

interface Props {
  readonly largo: string | null;
  readonly color: string;
  readonly atenuada?: boolean;
}

export function BarraHorizontal({ largo, color, atenuada }: Props): ReactElement {
  return (
    <div aria-hidden="true" className="h-3 w-full">
      {largo !== null && <div className={atenuada === true ? "h-3 rounded-sm opacity-30" : "h-3 rounded-sm"} style={{ width: largo, backgroundColor: color }} />}
    </div>
  );
}
