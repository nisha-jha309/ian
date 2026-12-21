export default function EventGallery({ rows }) {
    return (
        <div className="flex w-full flex-col gap-3 sm:gap-4 lg:gap-5">
            {rows.map((row, rowIdx) => {
                if (row.layout === "full") {
                    const img = row.images[0];
                    return (
                        <div
                            key={rowIdx}
                            className="mx-auto w-full max-w-[1820px] px-4 sm:px-6 lg:px-[80px]"
                        >
                            <div className="w-full overflow-hidden bg-[#1A1A1A]">
                                <img
                                    src={img.src}
                                    alt={img.alt}
                                    loading="lazy"
                                    className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-[1.02] sm:aspect-[16/8.5]"
                                />
                            </div>
                        </div>
                    );
                }

                if (row.layout === "two-col") {
                    return (
                        <div
                            key={rowIdx}
                            className="mx-auto w-full max-w-[1820px] px-4 sm:px-6 lg:px-[80px]"
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:gap-5">
                                {row.images.map((img, i) => (
                                    <div key={i} className="overflow-hidden bg-[#1A1A1A]">
                                        <img
                                            src={img.src}
                                            alt={img.alt}
                                            loading="lazy"
                                            className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                }

                if (row.layout === "two-col-dark") {
                    return (
                        <div key={rowIdx} className="w-full bg-[#111111] py-4 sm:py-6 lg:py-8">
                            <div className="mx-auto w-full max-w-[1820px] px-4 sm:px-6 lg:px-[80px]">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:gap-5">
                                    {row.images.map((img, i) => (
                                        <div key={i} className="overflow-hidden bg-[#1A1A1A]">
                                            <img
                                                src={img.src}
                                                alt={img.alt}
                                                loading="lazy"
                                                className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                }

                if (row.layout === "three-col") {
                    return (
                        <div
                            key={rowIdx}
                            className="mx-auto w-full max-w-[1820px] px-4 sm:px-6 lg:px-[80px]"
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
                                {row.images.map((img, i) => (
                                    <div key={i} className="overflow-hidden bg-[#1A1A1A]">
                                        <img
                                            src={img.src}
                                            alt={img.alt}
                                            loading="lazy"
                                            className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                }

                return null;
            })}
        </div>
    );
}