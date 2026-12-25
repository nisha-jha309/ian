import CareerHero from "../../components/career/careerHero";
import JoinTeamSection from "../../components/career/joinTeam";
import WhyWorkSection from "../../components/career/whyWorkSection";
import OurPeopleSection from "../../components/career/ourPeopleSection";
import OpenPositionsSection from "../../components/career/openPositionsSection";
import { usePublicPage } from "../../hooks/usePublicPage";

export default function Careers() {
    const { sectionsByKey } = usePublicPage("careers");

    return (
        <main className="w-full overflow-x-hidden">
            <CareerHero section={sectionsByKey["hero"]} />
            <JoinTeamSection section={sectionsByKey["join-team"]} />
            <WhyWorkSection section={sectionsByKey["why-work"]} />
            <OurPeopleSection section={sectionsByKey["our-people"]} />
            <OpenPositionsSection section={sectionsByKey["open-positions"]} />
        </main>
    );
}