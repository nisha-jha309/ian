import AboutStorySection from "../../components/about/aboutStory";
import LeadershipSection from "../../components/about/leadership";
import AwardsSection from "../../components/about/awards";
import BookSection from "../../components/about/book";
import { usePublicPage } from "../../hooks/usePublicPage";

export default function About() {
    const { sectionsByKey } = usePublicPage("about");

    return (
        <main className="w-full overflow-x-hidden">
            <AboutStorySection section={sectionsByKey["story-values"]} />
            <LeadershipSection section={sectionsByKey["leadership"]} />
            <AwardsSection section={sectionsByKey["awards"]} />
            <BookSection section={sectionsByKey["book"]} />
        </main>
    );
}