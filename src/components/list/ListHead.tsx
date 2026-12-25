import type { ReactNode } from "react";
import type { SetView } from "@/lib/data";
import { photoAt } from "@/lib/images";

/** The three sets fanned beside a list's title: its first sets with a photo, one per theme first. */
function fanOf(sets: readonly SetView[]): SetView[] {
  const withPhoto = sets.filter((v) => v.image);
  const seen = new Set<string>();
  const first = withPhoto.filter((v) => !seen.has(v.set.theme) && seen.add(v.set.theme));
  return [...first, ...withPhoto.filter((v) => !first.includes(v))].slice(0, 3);
}

/** The top of every list: its title and first words, with three of its own sets fanned beside them on a wide window. */
export function ListHead({ sets, photos, children }: { sets?: readonly SetView[]; photos?: string[]; children: ReactNode }) {
  const fan = photos ?? fanOf(sets ?? []).map((v) => v.image!);
  return (
    <div className="list-head">
      <div className="list-words">{children}</div>
      {fan.length === 3 ? (
        <div className="list-fan" aria-hidden="true">
          {fan.map((src) => (
            <div key={src}>
              <img src={photoAt(src, "tile")} alt="" width={184} height={184} decoding="async" />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
