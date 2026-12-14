import Image from "next/image";

// Split layout used by the Sign In and Sign Up pages
export default function AuthShell({ title, subtitle, children, image, quote }) {
  return (
    <section className="page-container py-10 md:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-xl shadow-brand-red/5 lg:grid-cols-2">
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <div className="relative hidden min-h-[560px] lg:block">
          <Image src={image} alt="Fresh pizza" fill sizes="(min-width: 1024px) 40vw, 0px" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-white">
            <p className="font-heading text-2xl leading-snug font-semibold">{quote}</p>
            <p className="mt-2 text-sm text-white/75">Join thousands of pizza lovers on PizzaHub.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
