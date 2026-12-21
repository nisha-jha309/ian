import HomeBanner from "../../components/home/homebannerSection"
import IntroSection from "../../components/home/introSection";
import ClientsSection from "../../components/home/clientSection";
import WorksSection from "../../components/home/workSection";
import WhatWeDoSection from "../../components/home/whatwedoSection";
import AboutSection from "../../components/home/aboutSection";
import InsightsSection from "../../components/home/insightSection";

export default function Home() {
    return (
        <main className="w-full overflow-x-clip">
            <HomeBanner />
            <IntroSection />
            <ClientsSection />
            <WorksSection />
            <WhatWeDoSection />
            <AboutSection />
            <InsightsSection />
        </main>
    );
}