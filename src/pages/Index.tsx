import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import HeroBanner from "@/components/home/HeroBanner";
import NeedTodaySection from "@/components/home/NeedTodaySection";
import PopularServicesSection from "@/components/home/PopularServicesSection";
import WhyChooseSection from "@/components/home/WhyChooseSection";
import HomeSections from "@/components/home/HomeSections";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1 container py-4 md:py-6">
        <HeroBanner />
        <NeedTodaySection />
        <PopularServicesSection />
        <WhyChooseSection />
        <HomeSections />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
