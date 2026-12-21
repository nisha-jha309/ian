import ContactHero from "../../components/contact/heroSection";
import ContactForm from "../../components/contact/contactForm";
import MapSection from "../../components/contact/mapSection";

export default function Contact() {
    return (
        <main className="w-full overflow-x-hidden">
            <ContactHero />
            <ContactForm />
            <MapSection />
        </main>
    );
}