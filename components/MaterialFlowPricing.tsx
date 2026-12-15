import Link from "next/link";

// Keep in step with MaterialFlow's own billing: frontend/src/lib/billing-plans.ts
const plans = [
  { name: "Starter", users: 3, month: 99, year: 990, complete: 199 },
  { name: "Growth", users: 10, month: 199, year: 1990, complete: 279 },
  { name: "Business", users: 25, month: 349, year: 3490, complete: 399 },
];

const FOUNDING_DISCOUNT = 0.3;

const extras = [
  { label: "Sales add-on", value: "$49 a month on any plan" },
  { label: "Manufacturing add-on", value: "$99 a month on Starter. On Growth and Business it comes with the price that includes both, which costs less." },
  {
    label: "Both add-ons",
    value: "See the included price on each plan. On Starter, pick it at sign-up or in your first 30 days.",
  },
  { label: "Extra users", value: "$15 a month each, on any plan" },
  { label: "Remote setup", value: "Optional, from $499 one time" },
];

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function MaterialFlowPricing() {
  return (
    <section
      id="pricing"
      className="scroll-mt-16 border-t border-rule bg-slip"
    >
      <div className="wrap py-16 md:py-24">
        <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">Pricing</h2>
        <p className="prose-block mt-6 text-lg leading-8 text-mute">
          One flat price for your team, not a price per user. Every plan has the
          same purchasing and inventory features, so pick one by how many people
          need to log in. Start with a 14-day free trial, no card required.
        </p>

        <ul className="mt-10 grid border border-rule bg-sheet md:grid-cols-3">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className="border-b border-rule p-6 last:border-b-0 md:border-b-0 md:border-r md:p-8 md:last:border-r-0"
            >
              <h3 className="display text-3xl">{plan.name}</h3>
              <p className="mt-1 text-mute">Up to {plan.users} users</p>

              <p className="mt-6 flex items-baseline gap-2">
                <span className="display text-6xl">{usd(plan.month)}</span>
                <span className="text-mute">a month</span>
              </p>
              <p className="mt-2 text-mute">
                or {usd(plan.year)} a year, two months free
              </p>

              <p className="mt-6 bg-carbon-yellow px-3 py-2 font-medium">
                Founding price: $
                {(plan.month * (1 - FOUNDING_DISCOUNT)).toFixed(2)} a month
              </p>

              <p className="mt-6 border-t border-rule pt-4 leading-7 text-mute">
                <span className="font-semibold text-ink">
                  {usd(plan.complete)} a month
                </span>{" "}
                with Sales and Manufacturing included
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="display text-3xl">The founding customer offer</h3>
            <p className="prose-block mt-4 leading-7 text-mute">
              The first 10 companies get 30% off their whole subscription for
              24 months. In return, I ask for a short feedback call each
              quarter and an honest review after 90 days.
            </p>
            <Link
              href="/contact?interest=materialflow"
              className="btn btn-primary mt-6"
            >
              Become a founding customer
            </Link>
          </div>

          <dl className="self-start border-t-2 border-ink">
            {extras.map((item) => (
              <div
                key={item.label}
                className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
              >
                <dt className="font-medium">{item.label}</dt>
                <dd className="text-mute">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="mt-8 text-sm text-mute">
          Prices are in US dollars. Sales tax is added where it applies.
        </p>
      </div>
    </section>
  );
}
