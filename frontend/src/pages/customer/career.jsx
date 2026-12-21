import CareerHero from "../../components/career/careerHero";
import JoinTeamSection from "../../components/career/joinTeam";
import WhyWorkSection from "../../components/career/whyWorkSection";
import OurPeopleSection from "../../components/career/ourPeopleSection";
import OpenPositionsSection from "../../components/career/openPositionsSection";

export default function Careers() {
    return (
        <main className="w-full overflow-x-hidden">
            <CareerHero />
            <JoinTeamSection />
            <WhyWorkSection />
            <OurPeopleSection />
            <OpenPositionsSection />
        </main>
    );
}