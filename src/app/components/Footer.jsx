import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import Logo from "./Logo";
import { Suspense } from "react";
import CurrentYear from "./CurrentYear";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
  { href: "/signup", label: "Become a Vendor" },
  { href: "/signin", label: "Sign In" },
];

const categoryLinks = ["Classic Pizzas", "Vegetarian Pizzas", "Meat Lovers", "Sides & Appetizers"];

const socials = [
  { href: "https://facebook.com", label: "Facebook", icon: FaFacebookF },
  { href: "https://instagram.com", label: "Instagram", icon: FaInstagram },
  { href: "https://x.com", label: "X", icon: FaXTwitter },
  { href: "https://linkedin.com", label: "LinkedIn", icon: FaLinkedinIn },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#1c1512] text-[#e9ddd2]">
      <div className="page-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-[#b9a99b]">
            PizzaHub connects hungry pizza lovers with the best local pizzerias. Hot, fresh and delivered to your
            door.
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:-translate-y-0.5 hover:bg-brand-orange hover:text-white"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[#b9a99b] transition hover:text-brand-orange">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">Categories</h3>
          <ul className="space-y-2.5 text-sm">
            {categoryLinks.map((name) => (
              <li key={name}>
                <Link
                  href={`/menu?category=${encodeURIComponent(name)}`}
                  className="text-[#b9a99b] transition hover:text-brand-orange"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">Contact</h3>
          <ul className="space-y-3 text-sm text-[#b9a99b]">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              House 12, Road 7, Dhanmondi, Dhaka 1205
            </li>
            <li className="flex items-center gap-3">
              <Phone className="size-4 shrink-0 text-brand-orange" />
              <a href="tel:+8801700000000" className="hover:text-brand-orange">
                +880 1700-000000
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-brand-orange" />
              <a href="mailto:hello@pizzahub.com" className="hover:text-brand-orange">
                hello@pizzahub.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="page-container py-5 text-center text-xs text-[#9c8c7f]">
          © <Suspense fallback={null}><CurrentYear /></Suspense> PizzaHub. All rights reserved. Made with 🍕 and ❤️
        </p>
      </div>
    </footer>
  );
}
