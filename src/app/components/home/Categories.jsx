import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/app/lib/constants";
import SectionHeading from "../SectionHeading";
import FadeIn from "../FadeIn";

export default function Categories() {
  return (
    <section className="section-spacing bg-secondary/40">
      <div className="page-container">
        <FadeIn>
          <SectionHeading
            eyebrow="Categories"
            title="Find Your Perfect Slice"
            description="From timeless classics to gourmet creations — pick a category and start exploring."
          />
        </FadeIn>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, index) => (
            <FadeIn key={category.name} delay={(index % 3) * 0.08}>
              <Link
                href={`/menu?category=${encodeURIComponent(category.name)}`}
                className="group relative flex h-44 overflow-hidden rounded-3xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-red/10"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
                <div className="relative flex flex-col justify-end p-6 text-white">
                  <span className="text-3xl">{category.emoji}</span>
                  <h3 className="mt-2 text-xl font-semibold">{category.name}</h3>
                  <p className="text-sm text-white/80">{category.description}</p>
                </div>
                <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition group-hover:bg-brand-orange">
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
