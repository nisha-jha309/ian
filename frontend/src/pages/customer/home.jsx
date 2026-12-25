import HomeBanner from "../../components/home/homebannerSection"
import IntroSection from "../../components/home/introSection";
import ClientsSection from "../../components/home/clientSection";
import WorksSection from "../../components/home/workSection";
import WhatWeDoSection from "../../components/home/whatwedoSection";
import AboutSection from "../../components/home/aboutSection";
import InsightsSection from "../../components/home/insightSection";
import { usePublicPage } from "../../hooks/usePublicPage";

export default function Home() {
    const { sectionsByKey } = usePublicPage("home");

    return (
        <main className="w-full overflow-x-clip">
            <HomeBanner section={sectionsByKey["hero-banner"]} />
            <IntroSection section={sectionsByKey["intro"]} />
            <ClientsSection section={sectionsByKey["clients"]} />
            <WorksSection section={sectionsByKey["works"]} />
            <WhatWeDoSection section={sectionsByKey["what-we-do"]} />
            <AboutSection section={sectionsByKey["about"]} />
            <InsightsSection section={sectionsByKey["insights"]} />
        </main>
    );
}