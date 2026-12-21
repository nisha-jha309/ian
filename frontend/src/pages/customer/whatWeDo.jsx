import HeroSection from "../../components/WhatweDo/heroSection";
import AboutWorkSection from "../../components/WhatweDo/aboutWorkSection";
import KeyProjectsSection from "../../components/WhatweDo/KeyProjects";

export default function WhatWeDo() {
    return (
        <main className="w-full overflow-x-hidden">
            <HeroSection />
            <AboutWorkSection />
            <KeyProjectsSection />
        </main>
    );
}