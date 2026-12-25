import HeroSection from "../../components/WhatweDo/heroSection";
import AboutWorkSection from "../../components/WhatweDo/aboutWorkSection";
import KeyProjectsSection from "../../components/WhatweDo/keyProjects"
import { usePublicPage } from "../../hooks/usePublicPage";

export default function WhatWeDo() {
    const { sectionsByKey } = usePublicPage("what-we-do");

    return (
        <main className="w-full overflow-x-hidden">
            <HeroSection section={sectionsByKey["hero"]} />
            <AboutWorkSection section={sectionsByKey["capabilities"]} />
            <KeyProjectsSection section={sectionsByKey["key-projects"]} />
        </main>
    );
}