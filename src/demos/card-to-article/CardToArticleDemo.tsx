import { CardToArticle, type ArticleItem } from "../../components/arsh/components/card-to-article";
import { authorOrbs, sceneImages } from "./scenes";

function Byline({ name, date }: { name: string; date: string }) {
  return (
    <div className="mb-[18px] flex items-center gap-2">
      <img src={authorOrbs[name]} alt="" className="size-7 rounded-full object-cover" />
      <span className="text-[13px] font-medium text-foreground">{name}</span>
      <span className="text-[13px] text-text-muted">{date}</span>
    </div>
  );
}


const items: ArticleItem[] = [
  {
    id: "glass-house",
    tag: "Case study",
    title: "A house built for summer",
    meta: "5 min read",
    image: sceneImages.poolHouse,
    imageAlt: "A modern glass house beside a long pool under a clear sky",
    body: (
      <>
        <Byline name="Jasmine Brooks" date="Sep 18, 2026" />
        <p>
          The brief was simple and a little unreasonable: all glass on the south side, no air
          conditioning, and a pool that feels like part of the living room.
        </p>
        <p>
          We started with the roof. A deep overhang shades the glass from the high summer sun but
          lets the low winter light reach the back wall, which is poured concrete and holds the
          warmth into the evening.
        </p>
        <blockquote>
          The pool does half the work. Air crossing the water drops a few degrees before it reaches
          the house.
        </blockquote>
        <p>
          Every pane opens. On a still day the house breathes through the long side; when the wind
          turns, the clerestory at the back pulls warm air up and out.
        </p>
        <p>
          After two summers the owners have not once wished for a thermostat. The electricity bill
          is lower than the apartment they left.
        </p>
      </>
    ),
  },
  {
    id: "lisbon",
    tag: "Travel",
    title: "Three slow days in Lisbon",
    meta: "4 min read",
    image: sceneImages.lisbonTram,
    imageAlt: "A yellow tram on a street lined with historic buildings in Lisbon",
    body: (
      <>
        <Byline name="Sofia Ramirez" date="Sep 11, 2026" />
        <p>
          Skip the famous tram line at noon. Take the 28 at seven in the morning, when it is full
          of people going to work and the light is still low on the tiles.
        </p>
        <p>
          Spend the second day on foot in Alfama. Get lost on purpose, stop for a bica whenever you
          see a counter with a queue of locals, and end at the viewpoint above the river.
        </p>
        <blockquote>Lisbon rewards the people who walk uphill twice.</blockquote>
        <p>
          On the last day, cross the river by ferry and eat grilled fish in Cacilhas with the whole
          city spread out on the other bank.
        </p>
      </>
    ),
  },
  {
    id: "live-menus",
    tag: "Changelog",
    title: "Live menus",
    meta: "2 min read",
    image: sceneImages.chefPlating,
    imageAlt: "A chef spooning sauce onto a plated dish in a dark kitchen",
    body: (
      <>
        <Byline name="Daniel Kim" date="Sep 4, 2026" />
        <p>
          When the kitchen runs out of a dish, it now disappears from every table tablet and the
          online menu within a second.
        </p>
        <p>
          Prices, allergens, and photos sync the same way. Changes made on the pass show up for
          guests before the next order goes in.
        </p>
        <blockquote>Fewer awkward conversations about the last portion of salmon.</blockquote>
        <p>The update is live for every venue on the Kitchen plan. Nothing to install.</p>
      </>
    ),
  },
  {
    id: "seasons",
    tag: "Essay",
    title: "Planning in seasons",
    meta: "6 min read",
    image: sceneImages.mountainRidges,
    imageAlt: "Layered mountain ridges under a warm evening sky",
    body: (
      <>
        <Byline name="Nathan Cole" date="Aug 28, 2026" />
        <p>
          Two week sprints taught us to ship small things quickly. They also taught us to avoid
          anything that needed a quarter of quiet thinking.
        </p>
        <p>
          So we moved to seasons: twelve weeks with one ambitious goal, a cooldown, and nothing on
          the roadmap that we cannot explain in one sentence.
        </p>
        <blockquote>A season is long enough to be wrong and still recover.</blockquote>
        <p>
          The surprising part was morale. People could see the shape of the work, and the end of
          it, from the first week.
        </p>
      </>
    ),
  },
];

export function CardToArticleDemo() {
  return (
    <div className="flex min-h-dvh items-center">
      <div className="mx-auto w-full max-w-[728px] px-6 py-2">
        <CardToArticle items={items} />
      </div>
    </div>
  );
}
