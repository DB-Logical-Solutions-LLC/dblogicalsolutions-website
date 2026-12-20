import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import PrepregNeedCalculator from "@/components/PrepregNeedCalculator";
import PrepregToolSwitch from "@/components/PrepregToolSwitch";
import CallToAction from "@/components/CallToAction";
import ToolDisclaimer from "@/components/ToolDisclaimer";

export const metadata: Metadata = {
  title: "Prepreg Material Calculator: How Much to Cut a Job",
  description:
    "Free prepreg material calculator. Enter your ply table, number of parts and roll width to get the linear yards, feet, square feet and pounds needed, with waste for 0/90 and ±45 bias plies, and check if there's enough on the roll.",
};

const steps = [
  {
    title: "0/90 plies",
    text: "The calculator works out how many pieces fit across the roll, with your spacing between them, and how many rows that takes. It tries each ply both ways and keeps the shorter layout, then adds your 0/90 waste allowance.",
  },
  {
    title: "±45 bias plies",
    text: "Bias pieces are cut at an angle, so they're figured by area: the pieces' total area ÷ roll width, plus your ±45 waste allowance. If a ply turned 45° is wider than the roll, you'll see a note that it needs a splice.",
  },
  {
    title: "Waste allowance",
    text: "Every shop cuts differently, so both waste percentages are yours to set. Start with 10% and 25%, then compare with what jobs really use (the usage calculator gives you that from the freezer weights) and adjust.",
  },
  {
    title: "Enough on the roll?",
    text: "Enter what's left on the roll in feet or yards, or by weight if you've filled in the material weight. The calculator compares it with what the job needs and tells you the spare or the shortfall.",
  },
];

export default function PrepregMaterialNeededPage() {
  return (
    <>
      <PageHero title="Prepreg material calculator">
        <p>
          Enter the plies for one part, how many parts you&apos;re making and the
          roll width. You get the linear yards, feet, square feet and pounds to
          cut the job, and whether the roll in the freezer has enough. Free to
          use, no sign-up.
        </p>
      </PageHero>

      <section className="bg-slip">
        <div className="wrap py-12 md:pb-24 md:pt-16">
          <PrepregToolSwitch current="/tools/prepreg-material-needed" />
          <PrepregNeedCalculator />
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
            Each ply size is laid out on its own, so different sizes that could
            share a row across the roll aren&apos;t combined. That makes the
            number a little high, which is the safe side when you&apos;re
            pulling or ordering material.
          </p>
        </div>
      </section>

      <section className="bg-slip">
        <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
              Plan it from the part, not a guess
            </h2>
          </div>
          <div>
            <p className="prose-block text-lg leading-8 text-mute">
              I built MaterialFlow, purchasing and inventory software for small
              manufacturers, to keep stock numbers right without retyping logs.
              If your shop figures material from ply tables by hand, I want to
              hear how you do it today.
            </p>
            <Link href="/products/materialflow" className="btn btn-primary mt-8">
              See MaterialFlow
            </Link>
          </div>
        </div>
      </section>

      <CallToAction
        title="Need a tool like this for your shop?"
        text="If your team figures material by hand or keeps logs on paper, tell me how it works today. I build practical software for small manufacturers."
        button="Start a conversation"
      />
    </>
  );
}
