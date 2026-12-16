/* Real screens of MaterialFlow, filled with a made-up company. Retake them when the app's look changes. */

type Picture = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** A phone-sized version, so the words stay readable on a small screen */
  phone?: { src: string; width: number; height: number };
};

function Screen({ src, width, height, alt, phone }: Picture) {
  return (
    <picture>
      {phone && <source media="(max-width: 639px)" srcSet={phone.src} width={phone.width} height={phone.height} />}
      {/* Already sized and compressed, and next/image can't swap in the phone version */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full border border-rule bg-white shadow-sm"
      />
    </picture>
  );
}

export default function AppPictures() {
  return (
    <section className="border-b border-rule bg-slip">
      <div className="wrap py-16 md:py-24">
        <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)]">See what you get</h2>
        <p className="prose-block mt-4 text-lg leading-8 text-mute">
          These are real MaterialFlow screens. The company, suppliers, and
          numbers are made up.
        </p>

        <figure className="mt-10">
          <Screen
            src="/images/materialflow/purchasing.webp"
            width={2560}
            height={1850}
            phone={{ src: "/images/materialflow/purchasing-phone.webp", width: 780, height: 1380 }}
            alt="The Purchasing screen: two late purchase orders, each with a button to send a past-due notice, and three items to reorder."
          />
          <figcaption className="prose-block mt-5">
            <h3 className="display text-3xl">Start with what is late</h3>
            <p className="mt-2 text-lg leading-8 text-mute">
              Open the day with the orders to chase and the stock to reorder.
              One click sends the follow-up.
            </p>
          </figcaption>
        </figure>

        <div className="mt-16 grid gap-12 md:grid-cols-[minmax(0,2.35fr)_minmax(0,1fr)] md:gap-10">
          <figure>
            <Screen
              src="/images/materialflow/item.webp"
              width={2560}
              height={1840}
              phone={{ src: "/images/materialflow/item-phone.webp", width: 780, height: 1380 }}
              alt="An item's page: 20 sheets available to use, the reorder point, stock value, where it is, and every time it moved."
            />
            <figcaption className="prose-block mt-5">
              <h3 className="display text-3xl">Know what you can use</h3>
              <p className="mt-2 text-lg leading-8 text-mute">
                How much is available, where it is, and every receipt, issue,
                and correction behind that number.
              </p>
            </figcaption>
          </figure>

          <figure className="max-w-xs md:max-w-none">
            <Screen
              src="/images/materialflow/supplier.webp"
              width={780}
              height={1504}
              alt="What a supplier sees on their phone: the order, and a choice of on track, delayed, or there's a problem."
            />
            <figcaption className="mt-5">
              <h3 className="display text-3xl">Suppliers just answer</h3>
              <p className="mt-2 text-lg leading-8 text-mute">
                They open a link from their email, with no account needed, and
                their answer lands on your order.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
