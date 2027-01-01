import { pathInMarket, REGION, REGIONS, type Region } from "@/lib/regions";
import { Flag } from "./Flag";

/** The home hero's region row on phones (owner, 2027-01-01): plain links to each region's home, as the header's menu gives them. */
export function RegionStrip({ region }: { region: Region }) {
  return (
    <div className="region-strip">
      <nav aria-label="Choose your region">
        {REGIONS.map((r) => (
          <a key={r} href={pathInMarket("/", r)} aria-current={r === region ? "true" : undefined} title={`${REGION[r].name} · ${REGION[r].currency}`}>
            <Flag code={r} />
            {REGION[r].short}
          </a>
        ))}
      </nav>
    </div>
  );
}
