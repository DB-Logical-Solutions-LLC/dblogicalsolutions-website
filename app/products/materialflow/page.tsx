import type { Metadata } from "next";
import Link from "next/link";
import PoLedger from "@/components/PoLedger";
import MaterialFlowPricing from "@/components/MaterialFlowPricing";
import AppPictures from "@/components/AppPictures";
import CallToAction from "@/components/CallToAction";

export const metadata: Metadata = {
  title: {
    absolute:
      "MaterialFlow by DB Logical Solutions LLC | Purchasing & Inventory Software",
  },
  description:
    "Purchasing and inventory software for small manufacturers, from $99 a month. Now taking founding customers: 30% off for 24 months for the first 10 companies.",
};

const included = [
  {
    title: "Purchase order tracking",
    text: "Every open order in one list, sorted by what needs attention: late, not confirmed, or due soon.",
  },
  {
    title: "Supplier follow-up",
    text: "Suppliers get an email with a link to confirm the order. They do not need an account, and their answer updates the purchase order.",
  },
  {
    title: "Receiving into inventory",
    text: "Receive against the purchase order, in full or in part, and the material goes into inventory in the right location.",
  },
  {
    title: "Stock by location",
    text: "Track material across receiving, raw stock, racks, and the floor, and move it between locations as it is used.",
  },
  {
    title: "Lots, rolls, and counts",
    text: "Track material by lot or roll when it matters, and run stock counts to keep the numbers honest.",
  },
  {
    title: "Full transaction history",
    text: "Every receipt and transfer is recorded and tied back to its purchase order line, so you can see where material came from and where it went.",
  },
];

const addOns = [
  {
    title: "Sales",
    text: "Quotes, customers, and a shared list of leads, so everyone can see who called whom and what each job involves.",
  },
  {
    title: "Manufacturing",
    text: "Jobs and their parts, bills of materials, work orders, and work centers.",
  },
];

export default function MaterialFlowPage() {
  return (
    <>
      <section className="border-b border-rule bg-slip">
        <div className="wrap grid gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="display text-[clamp(3rem,7vw,5.5rem)]">
                MaterialFlow{" "}
                <span className="mt-2 block font-sans text-xl font-medium leading-snug tracking-normal text-mute md:text-2xl">
                  by DB Logical Solutions LLC
                </span>
              </h1>
              <span className="rounded-[2px] border border-brand px-2.5 py-1 text-sm font-medium text-brand">
                Now taking founding customers
              </span>
            </div>

            <p className="prose-block mt-6 text-lg leading-8 text-mute">
              Purchasing and inventory software for small manufacturers who
              need to know what is ordered, what is late, and what has arrived,
              without taking on a full ERP.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact?interest=materialflow"
                className="btn btn-primary"
              >
                Become a founding customer
              </Link>
              <a href="#pricing" className="btn btn-outline text-ink">
                See pricing
              </a>
            </div>
          </div>

          <PoLedger />
        </div>
      </section>

      <AppPictures />

      <section className="bg-sheet">
        <div className="wrap py-16 md:py-24">
          <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
            What every plan includes
          </h2>

          <ul className="mt-10 border-t-2 border-ink">
            {included.map((item) => (
              <li
                key={item.title}
                className="grid gap-3 border-b border-rule py-7 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12"
              >
                <h3 className="display text-3xl">{item.title}</h3>
                <p className="prose-block text-lg leading-8 text-mute">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-slip">
        <div className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
              Why not a full ERP
            </h2>
            <p className="prose-block mt-6 text-lg leading-8 text-mute">
              A full ERP can do a lot. It can also take months to set up and
              bring more process than a small shop needs. MaterialFlow starts
              with one job done well, knowing what you ordered, what is late,
              and what arrived, and grows from there.
            </p>
          </div>

          <div>
            <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
              Built in modules
            </h2>
            <p className="prose-block mt-6 text-lg leading-8 text-mute">
              Purchasing and inventory is the core every shop starts with.
              Sales and Manufacturing are add-ons, so you only pay for what
              your shop uses.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-sheet">
        <div className="wrap py-16 md:py-24">
          <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">
            Add-on modules
          </h2>

          <ul className="mt-10 border-t-2 border-ink">
            {addOns.map((item) => (
              <li
                key={item.title}
                className="grid gap-3 border-b border-rule py-7 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12"
              >
                <h3 className="display text-3xl">{item.title}</h3>
                <p className="prose-block text-lg leading-8 text-mute">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <MaterialFlowPricing />

      <CallToAction
        title="Become a founding customer"
        text="If chasing suppliers and checking stock eats part of your week, tell me how your shop buys today. I will tell you honestly whether MaterialFlow fits."
        button="Become a founding customer"
        href="/contact?interest=materialflow"
      />
    </>
  );
}
