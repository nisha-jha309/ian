import WorkGridSection from "../../components/works/workGridSection";
import ClientsSection from "../../components/home/clientSection";

export default function Work() {
    return (
        <main className="w-full overflow-x-hidden">
            <WorkGridSection />
            <ClientsSection />
        </main>
    );
}