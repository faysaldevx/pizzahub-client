import Link from "next/link";
import { ClipboardList, PartyPopper, Search, UserPlus } from "lucide-react";
import SectionHeading from "../SectionHeading";
import FadeIn from "../FadeIn";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: UserPlus, title: "Create an account", text: "Sign up as a customer in seconds with email or Google." },
  { icon: Search, title: "Browse the menu", text: "Search, filter by category or location and sort by price." },
  { icon: ClipboardList, title: "Place your order", text: "Pick a delivery date, add your address and a note for the vendor." },
  { icon: PartyPopper, title: "Enjoy your pizza", text: "The vendor accepts your order and you track it from your dashboard." },
];

export default function HowItWorks() {
  return (
    <section className="section-spacing bg-[#1c1512] text-white">
      <div className="page-container">
        <FadeIn>
          <SectionHeading
            eyebrow="How it works"
            title="How PizzaHub Works"
            description="From craving to doorstep in four easy steps."
            className="[&_h2]:text-white [&_p]:text-white/70"
          />
        </FadeIn>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <FadeIn key={title} delay={index * 0.1} className="h-full">
              <li className="relative h-full rounded-3xl border border-white/10 bg-white/5 p-6">
                <span className="absolute top-5 right-6 font-heading text-5xl font-bold text-white/10">
                  0{index + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-red to-brand-orange text-white shadow-lg shadow-brand-red/30">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
              </li>
            </FadeIn>
          ))}
        </ol>

        <div className="mt-12 text-center">
          <Button size="lg" asChild>
            <Link href="/menu">Start ordering</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
