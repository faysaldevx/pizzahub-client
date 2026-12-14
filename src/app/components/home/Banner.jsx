"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock, Flame, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Banner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/70 via-background to-background">
      {/* Soft decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-brand-orange/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full bg-brand-red/10 blur-3xl" />

      <div className="page-container relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-orange/30 bg-card px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm">
            <Flame className="size-4 text-brand-orange" /> Fresh from local pizzerias
          </span>

          <h1 className="mt-6 text-4xl leading-[1.1] font-bold sm:text-5xl lg:text-6xl">
            Hot &amp; Fresh Pizza <span className="text-brand-red">Delivered</span> to Your Door
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Discover hand-crafted pizzas, crispy sides and sweet treats from the best vendors in your city. Pick a
            delivery date, place your order, and track it right from your dashboard.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/menu">
                Explore Pizza Menu <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/signup">Become a Vendor</Link>
            </Button>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              { value: "50+", label: "Local vendors" },
              { value: "200+", label: "Menu items" },
              { value: "4.9★", label: "Avg. rating" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-2xl font-bold text-foreground">{stat.value}</dt>
                <dd className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          className="relative mx-auto w-full max-w-lg"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
        >
          <div className="relative aspect-square overflow-hidden rounded-full border-8 border-card shadow-2xl shadow-brand-red/20">
            <Image
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&q=80&auto=format&fit=crop"
              alt="A freshly baked pizza"
              fill
              priority
              sizes="(min-width: 1024px) 32rem, 90vw"
              className="object-cover"
            />
          </div>

          {/* Floating info cards */}
          <div className="absolute top-8 -left-2 flex items-center gap-3 rounded-2xl border bg-card/95 p-3 shadow-lg backdrop-blur sm:-left-6">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-basil/15 text-brand-basil">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Schedule delivery</p>
              <p className="text-xs text-muted-foreground">Pick any future date</p>
            </div>
          </div>
          <div className="absolute -right-2 bottom-10 flex items-center gap-3 rounded-2xl border bg-card/95 p-3 shadow-lg backdrop-blur sm:-right-6">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-cheese/25 text-amber-600">
              <Star className="size-5 fill-current" />
            </span>
            <div>
              <p className="text-sm font-semibold">Top-rated vendors</p>
              <p className="text-xs text-muted-foreground">Premium picks featured</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
