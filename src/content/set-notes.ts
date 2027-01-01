// Short dated notes on one set's page (owner, 1 January 2027, from the daily ideas): early access at LEGO.com, a free gift with the set. Every
// fact has its source, what the source leaves out is said, and a line goes by itself after its last day. Nothing here is a price of ours.
import type { Region } from "@/lib/regions";

export interface SetNote {
  /** First and last day shown, YYYY-MM-DD, by UTC. */
  from: string;
  to: string;
  text: string;
  source: { label: string; url: string };
  /** Only in these markets. Absent: everywhere. */
  regions?: readonly Region[];
}

export const SET_NOTES: Readonly<Record<string, readonly SetNote[]>> = {
  "11391": [
    {
      from: "2026-12-31",
      to: "2027-01-03",
      text: "LEGO Insiders members can buy it at LEGO.com from 1 January 2027. Everyone else can from 4 January. Joining is free.",
      source: { label: "LEGO.com", url: "https://www.lego.com/en-us/product/clock-tower-11391" },
      regions: ["US", "UK"],
    },
    {
      // LEGO gives no end date, so the line is taken down after two weeks, not left to go stale.
      from: "2026-12-31",
      to: "2027-01-14",
      text: "LEGO gives a free Ticket Booth (50029, 237 pieces) with the Clock Tower from 1 January 2027, while stocks last. No end date or list of countries has been published, so check that it is in your basket before you pay.",
      source: { label: "Brick Fanatics", url: "https://www.brickfanatics.com/lego-january-2027-gifts-purchase-modular-building" },
    },
  ],
};

export function setNotes(n: string, region: Region, today: string): SetNote[] {
  return (SET_NOTES[n] ?? []).filter((x) => x.from <= today && today <= x.to && (!x.regions || x.regions.includes(region)));
}
