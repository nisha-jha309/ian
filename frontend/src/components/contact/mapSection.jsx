export default function MapSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const iframeTitle = c.iframeTitle || "Infinity Advertising Network Location";
    const embedUrl =
        c.embedUrl ||
        "https://www.google.com/maps?q=Infinity+Advertising+Network+Faridabad+Haryana&output=embed";

    return (
        <section className="w-full bg-[#EEEEEE]">
            <div className="h-[280px] w-full sm:h-[360px] md:h-[420px] lg:h-[500px] xl:h-[560px]">
                <iframe
                    title={iframeTitle}
                    src={embedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                    allowFullScreen
                />
            </div>
        </section>
    );
}