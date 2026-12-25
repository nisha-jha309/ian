import ContactHero from "../../components/contact/heroSection";
import ContactForm from "../../components/contact/contactForm";
import MapSection from "../../components/contact/mapSection";
import { usePublicPage } from "../../hooks/usePublicPage";

export default function Contact() {
    const { sectionsByKey } = usePublicPage("contact");

    return (
        <main className="w-full overflow-x-hidden">
            <ContactHero section={sectionsByKey["hero"]} />
            <ContactForm section={sectionsByKey["contact-form"]} />
            <MapSection section={sectionsByKey["map"]} />
        </main>
    );
}