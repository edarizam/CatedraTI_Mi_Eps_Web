import type { ReactElement } from "react";

interface Props {
  readonly largo: string | null;
  readonly color: string;
}

export function BarraHorizontal({ largo, color }: Props): ReactElement {
  return (
    <div aria-hidden="true" className="h-3 w-full">
      {largo !== null && <div className="h-3 rounded-sm" style={{ width: largo, backgroundColor: color }} />}
    </div>
  );
}
