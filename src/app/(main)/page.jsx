import Banner from "@/app/components/home/Banner";
import FeaturedItems from "@/app/components/home/FeaturedItems";
import Categories from "@/app/components/home/Categories";
import WhyChoose from "@/app/components/home/WhyChoose";
import HowItWorks from "@/app/components/home/HowItWorks";

export default function HomePage() {
  return (
    <>
      <Banner />
      <FeaturedItems />
      <Categories />
      <WhyChoose />
      <HowItWorks />
    </>
  );
}
