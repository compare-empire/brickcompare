// "New LEGO sets for January 2027" (owner, 2026-12-29: a new-year guide on every site). The dates and list prices are LEGO.com's own US pages
// as we read them on 29 December 2026; the shelf at the end is live. No forecast, and nothing that LEGO.com does not say.
import { Shell, guideBySlug, SET_PHOTOS } from "@/views/Guides";
import { getSet, setView, type SetView } from "@/lib/data";
import { photoAt } from "@/lib/images";
import { setSlug } from "@/lib/themes";
import { SetGrid } from "@/components/SetCard";
import { storyBars, storyFigures, storyShelf, storyTimeline, type StoryPhoto } from "@/lib/story";

export const NEW_SETS_SLUG = "new-lego-sets-january-2027";
/** Shown live at the foot of the guide, dearest and best known first. */
export const NEW_SET_PICKS = ["75467", "42248", "11391", "31222", "60536", "11392", "71883", "11394", "76483", "76487", "75482", "42254"];

const at = (n: string) => `/set/${setSlug(n, getSet(n)?.name ?? "")}`;
const pic = (n: string): StoryPhoto => ({ src: photoAt(SET_PHOTOS[n], "tile"), alt: `LEGO ${n} ${getSet(n)?.name ?? ""}`.trim(), href: at(n) });
const link = (n: string, text: string) => `<a href="${at(n)}">${text}</a>`;
const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />;

export function NewSetsGuide() {
  const g = guideBySlug(NEW_SETS_SLUG)!;
  const live = NEW_SET_PICKS.map((n) => setView(n, "US")).filter((v): v is SetView => !!v && v.rows.length > 0);
  const faq = [
    { q: "When do the new 2027 LEGO sets come out?", a: "Most arrive on January 1, 2027. LEGO.com's US pages gave that date for 153 of the 178 new sets we read on December 29, 2026. Three more are dated January 4, and 19 are dated March 1." },
    { q: "Will the new sets be cheaper if I wait?", a: "Some will, but do not count on another shop. Of 254 sets from 2026 that another US store had in stock on December 29, eight cost less there than LEGO's list price. LEGO.com itself had 46 of its 436 sets from 2026 on sale that day, mostly 20% or 30% off." },
    { q: "What is the most expensive new set for January 2027?", a: "75467 A New Hope Movie Poster, at $299.99 for 3,209 pieces, dated January 4. 71888 Ivo's Ninja Dojo is next at $279.99, then the Technic Ferrari F80 at $269.99." },
    { q: "What is the cheapest new LEGO set?", a: "Nine cost $4.99 each: six single Botanicals flowers, a Technic Mighty Machines set, a Technic Formula 1 collectible due in April, and a Spring Elf minifigure." },
  ];
  return (
    <Shell g={g} faq={faq}>
      <p>
        <b>Short answer:</b> 153 new LEGO sets go on sale in the US on January 1, 2027, and six in ten of all the new sets cost under $30. Buy early only if you want a set for a date or you fear it selling out. New sets seldom cost less at other shops, and
        LEGO.com&rsquo;s own sales are where last year&rsquo;s sets were marked down.
      </p>
      <Html html={storyShelf(["42248", "75482", "11394", "76487", "31222"].map(pic))} />
      <p>
        We read LEGO.com&rsquo;s US pages for every set it lists. On December 29, 2026 that was 178 sets for 2027, each with its own date and price. The figures below are from that day. The prices at the foot of the page are today&rsquo;s.
      </p>
      <Html
        html={storyFigures([
          { show: "178", label: "new 2027 sets on LEGO.com on December 29" },
          { show: "153", label: "dated January 1" },
          { show: "$29.99", label: "the middle price of a new set" },
          { show: "15", label: "cost $100 or more" },
        ])}
      />
      <h2>The dates to know</h2>
      <Html
        html={storyTimeline([
          { when: "Now", title: "Ten sets are open for pre-order", text: `Seven of them ship from January 1, among them ${link("11392", "the Dune sandworm")} at $149.99, ${link("11394", "the French Bulldog Puppy")} at $129.99 and three Harry Potter sets, including ${link("76487", "the Hogwarts Express")} at $99.99.`, photo: pic("11392") },
          { when: "January 1", title: "The big day: 153 sets", text: `City has the most new sets, 20 of them. ${link("71888", "Ivo&rsquo;s Ninja Dojo")} is the dearest at $279.99, then ${link("42248", "the Technic Ferrari F80")} at $269.99 and ${link("31222", "Van Gogh&rsquo;s Almond Blossom")} at $219.99.`, photo: pic("42248") },
          { when: "January 4", title: "Two display pieces and an orchid", text: `${link("75467", "The A New Hope poster")}, $299.99, is the dearest new set of all. ${link("11391", "The Clock Tower")} is $249.99 for 3,264 pieces. LEGO Insiders members can buy it from January 1, and LEGO adds a free Ticket Booth (50029) while stocks last.`, photo: pic("11391") },
          { when: "March 1", title: "Eleven Formula 1 cars", text: `Speed Champions gets a car for each of the 11 teams, $29.99 each, starting with ${link("77267", "the Ferrari SF-26")}. ${link("67021", "Doctor Doom")} and ${link("43332", "Zootopia&rsquo;s Judy &amp; Nick")} ship the same day.`, photo: pic("77267"), soon: true },
        ])}
      />
      <h2>What the new sets cost</h2>
      <p>The spread is wide, so it helps to know what a normal price looks like. These are LEGO&rsquo;s own US list prices for the 178 sets.</p>
      <Html
        html={storyBars("New 2027 sets by list price, LEGO.com US, December 29, 2026", BANDS_2027.map(([label, value]) => ({ label, value, show: `${value} sets` })))}
      />
      <p>
        A larger box is often better value by the piece. Among the new sets with 300 pieces or more, the middle price is about 10 cents a piece. Van Gogh&rsquo;s Almond Blossom works out at under 8 cents. Price per piece says nothing about how good a set is,
        but it does show which boxes are priced high for their size.
      </p>
      <h2>Should you buy on day one or wait?</h2>
      <p>
        We checked what happened to the sets of 2026. Other shops hardly undercut LEGO: 254 of them were in stock at another US store we read on December 29, and eight cost less there than LEGO&rsquo;s list price. LEGO.com was the better place to look. It had 46 of
        its 436 sets from 2026 on sale that day, mostly at 20% or 30% off.
      </p>
      <Html
        html={storyBars("Share of 2026 sets under LEGO&rsquo;s list price, December 29, 2026", [
          { label: "On sale at LEGO.com", value: 10.6, show: "10.6%", note: "46 of 436 sets" },
          { label: "Cheaper at another US store", value: 3.1, show: "3.1%", note: "8 of 254 sets in stock at one" },
        ])}
      />
      <p>That was the week after Christmas, so it is one snapshot and not a rule. It still points to three sensible choices:</p>
      <ul>
        <li>
          <b>Buy at launch</b> if it is a gift with a date, or a set you would be sorry to miss. You are unlikely to be paying more than anyone else.
        </li>
        <li>
          <b>Wait</b> if you just like the look of it. Roughly one in ten of last year&rsquo;s sets was marked down by the end of the year. Most were not, so waiting is a chance and not a plan.
        </li>
        <li>
          <b>Look at 2025 and 2026 sets first</b> if you want a bargain now. <a href="/deals">Today&rsquo;s deals</a> lists every set under LEGO&rsquo;s price.
        </li>
      </ul>
      <h2>Which sets are leaving to make room?</h2>
      <p>
        LEGO.com carried its &ldquo;retiring soon&rdquo; flag on 147 sets on December 29, and several big ones were already sold out there, including the River Steamboat and the Natural History Museum. LEGO does not publish an end date for each set. If one of those
        is on your list, it is a better use of January money than a set that has only just arrived. See <a href="/retiring-soon">every set marked retiring soon</a>.
      </p>
      <h2>What we&rsquo;d do</h2>
      <p>
        Pick up any retiring set you want first. Then buy new sets you have a date for at LEGO&rsquo;s price, and leave the rest for a sale. Before you pay, open the set&rsquo;s page here and compare every shop. Our guide to{" "}
        <a href="/guides/is-lego-cheaper-on-lego-com">whether LEGO is cheaper on LEGO.com</a> shows when another store wins.
      </p>
      <h2>The biggest new sets, priced today</h2>
      <SetGrid items={live} promo={false} />
    </Shell>
  );
}

/** Counted from LEGO.com's US list prices of the 178 sets on 29 Dec 2026. */
export const BANDS_2027: [string, number][] = [
  ["Under $10", 27],
  ["$10 to $19.99", 42],
  ["$20 to $29.99", 37],
  ["$30 to $49.99", 20],
  ["$50 to $99.99", 37],
  ["$100 and over", 15],
];
