import Image from "next/image";
import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import NavLinks from "@/components/NavLinks";

const links = [
  { href: "/services", label: "Services" },
  { href: "/products/materialflow", label: "MaterialFlow" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-ink text-white">
      <div className="wrap flex items-stretch justify-between">
        <Link
          href="/"
          className="flex items-center py-3"
          aria-label="DB Logical Solutions home"
        >
          <Image
            src="/images/db-logical-logo-dark.svg"
            alt="DB Logical Solutions"
            width={469}
            height={104}
            priority
            className="h-10 w-auto md:h-11 object-contain"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-stretch md:flex">
          <NavLinks links={links} />
          <Link href="/contact" className="btn btn-light ml-4 self-center">
            Discuss a project
          </Link>
        </nav>

        <MobileNav links={links} />
      </div>
    </header>
  );
}
