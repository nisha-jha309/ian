import AboutStorySection from "../../components/about/aboutStory";
import LeadershipSection from "../../components/about/leadership";
import AwardsSection from "../../components/about/awards";
import BookSection from "../../components/about/book";

export default function About() {
    return (
        <main className="w-full overflow-x-hidden">
            <AboutStorySection />
            <LeadershipSection />
            <AwardsSection />
            <BookSection />
        </main>
    );
}