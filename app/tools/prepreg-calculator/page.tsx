import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import PrepregCalculator from "@/components/PrepregCalculator";
import CallToAction from "@/components/CallToAction";
import ToolDisclaimer from "@/components/ToolDisclaimer";
import PrepregToolSwitch from "@/components/PrepregToolSwitch";

export const metadata: Metadata = {
  title: "Prepreg Usage Calculator: Roll Weight to Square Feet & Linear Yards",
  description:
    "Free prepreg calculator. Enter a roll's weight out of and back into the freezer to get the square feet and linear yards used and left on the roll. Works from roll starting weight and length, weight per area, or fiber areal weight and resin content.",
};

const steps = [
  {
    title: "Pounds used",
    text: "Weight out of the freezer minus weight back in. The core and release paper are on the roll both times, so they cancel out.",
  },
  {
    title: "Weight per area",
    text: "From the roll's starting weight and length: lb per linear yard = starting weight ÷ starting yards. Or enter lb/ft², g/m², or the fiber areal weight and resin content (total = FAW ÷ (1 − resin %)).",
  },
  {
    title: "Square feet",
    text: "Pounds used ÷ lb per ft². Width doesn't change this: the same area of prepreg weighs the same off any roll.",
  },
  {
    title: "Linear yards",
    text: "Square feet ÷ (width in inches × 3 ÷ 12), because one yard of roll covers 3 ft times the width in feet. A narrower roll gives more yards for the same area.",
  },
];

export default function PrepregCalculatorPage() {
  return (
    <>
      <PageHero title="Prepreg usage calculator">
        <p>
          Weigh the roll when it leaves the freezer and when it comes back.
          This turns those two numbers into the square feet and linear yards
          used, and what&apos;s left on the roll. Free to use, no sign-up.
        </p>
      </PageHero>

      <section className="bg-slip">
        <div className="wrap py-12 md:pb-24 md:pt-16">
          <PrepregToolSwitch current="/tools/prepreg-calculator" />
          <PrepregCalculator />
          <ToolDisclaimer />
        </div>
      </section>

      <section className="bg-sheet">
        <div className="wrap py-16 md:py-24">
          <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
            How the math works
          </h2>
          <ul className="mt-10 border-t-2 border-ink">
            {steps.map((s) => (
              <li
                key={s.title}
                className="grid gap-3 border-b border-rule py-7 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12"
              >
                <h3 className="display text-3xl">{s.title}</h3>
                <p className="prose-block text-lg leading-8 text-mute">{s.text}</p>
              </li>
            ))}
          </ul>
          <p className="prose-block mt-8 text-mute">
            Make sure the starting weight is the material only. If the label
            weight includes the core and paper, tick the box and enter their
            weight, or yards used will come out low.
          </p>
        </div>
      </section>

      <section className="bg-slip">
        <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
              Still keeping a paper freezer log?
            </h2>
          </div>
          <div>
            <p className="prose-block text-lg leading-8 text-mute">
              Most shops weigh prepreg in pounds, buy it in square feet or
              yards, and keep inventory in whatever unit the ERP forced on
              them. I built MaterialFlow, purchasing and inventory software
              for small manufacturers, to keep stock numbers right
              without retyping logs. If tracking prepreg roll by roll matters
              to your shop, I want to hear how you do it today.
            </p>
            <Link href="/products/materialflow" className="btn btn-primary mt-8">
              See MaterialFlow
            </Link>
          </div>
        </div>
      </section>

      <CallToAction
        title="Need a tool like this for your shop?"
        text="If your team is converting units by hand or keeping logs on paper, tell me how it works today. I build practical software for small manufacturers."
        button="Start a conversation"
      />
    </>
  );
}
