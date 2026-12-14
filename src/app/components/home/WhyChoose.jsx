import { BadgeCheck, CalendarClock, ChefHat, ShieldCheck, Store, Truck } from "lucide-react";
import SectionHeading from "../SectionHeading";
import FadeIn from "../FadeIn";

const reasons = [
  { icon: ChefHat, title: "Crafted by local pizzerias", text: "Every item comes from real neighbourhood kitchens that love what they bake." },
  { icon: BadgeCheck, title: "Admin-approved menus", text: "Each menu item is reviewed by our team before it ever reaches your screen." },
  { icon: CalendarClock, title: "Schedule your delivery", text: "Planning a party? Choose the exact date you want your pizza delivered." },
  { icon: Truck, title: "Track every order", text: "See when vendors accept your order and follow its full status timeline." },
  { icon: ShieldCheck, title: "Secure accounts", text: "Email or Google sign-in, protected sessions and verified payments for vendors." },
  { icon: Store, title: "Grow as a vendor", text: "List your menu for free, then upgrade to Premium for unlimited, featured items." },
];

export default function WhyChoose() {
  return (
    <section className="section-spacing">
      <div className="page-container">
        <FadeIn>
          <SectionHeading
            eyebrow="Why PizzaHub"
            title="Why Choose PizzaHub?"
            description="We make ordering pizza simple for customers and selling pizza simple for vendors."
          />
        </FadeIn>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }, index) => (
            <FadeIn key={title} delay={(index % 3) * 0.08} className="h-full">
              <div className="h-full rounded-3xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-lg">
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-red/10 to-brand-orange/15 text-primary">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
