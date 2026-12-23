// Minifigures as photo tiles: people look for a face, not a name in a list (2026-12-22).
import { photoAt } from "@/lib/images";
import { regionPath, type Region } from "@/lib/regions";

export function FigTiles({ figs, region }: { figs: { id: string; name: string; img?: string | null; sub?: string }[]; region: Region }) {
  return (
    <div className="fig-tiles">
      {figs.map((f) => (
        <a key={f.id} href={regionPath(region, `/minifig/${f.id}`)} className="fig-tile">
          <span className="fig-tile-img">{f.img ? <img src={photoAt(f.img, "tile")} alt="" width={120} height={120} loading="lazy" decoding="async" /> : null}</span>
          <span className="fig-tile-name">{f.name}</span>
          {f.sub ? <span className="fig-tile-sub">{f.sub}</span> : null}
        </a>
      ))}
    </div>
  );
}
