export default function MapSection() {
    return (
        <section className="w-full bg-[#EEEEEE]">
            <div className="h-[280px] w-full sm:h-[360px] md:h-[420px] lg:h-[500px] xl:h-[560px]">
                <iframe
                    title="Infinity Advertising Network Location"
                    src="https://www.google.com/maps?q=Infinity+Advertising+Network+Faridabad+Haryana&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                    allowFullScreen
                />
            </div>
        </section>
    );
}