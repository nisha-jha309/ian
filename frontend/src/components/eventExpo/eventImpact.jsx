export default function EventImpactSection({ heading, rows }) {
    return (
        <div className="w-full pt-8 sm:pt-10 lg:pt-12">
            {/* Centered Light Heading */}
            {heading && (
                <div className="mx-auto max-w-[1040px] px-4 pb-5 text-center sm:px-6 sm:pb-6">
                    <h3 className="font-['Outfit',sans-serif] text-base font-medium tracking-widest text-[#111111] uppercase sm:text-lg lg:text-xl">
                        {heading}
                    </h3>
                </div>
            )}

            {/* Dark Full-Width Impact Band */}
            <div className="w-full bg-[#111111] py-8 text-white sm:py-10 lg:py-12">
                <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
                    {rows.map((row, idx) => (
                        <div
                            key={idx}
                            className="grid grid-cols-1 items-center gap-3 rounded-md border border-white/15 bg-[#161616] px-5 py-4 transition-colors duration-200 hover:border-white/30 sm:grid-cols-12 sm:gap-6 sm:px-7 sm:py-5"
                        >
                            {/* Left Label */}
                            <div className="sm:col-span-4">
                                <span className="font-['Outfit',sans-serif] text-sm font-medium tracking-wide text-white sm:text-base lg:text-lg">
                                    {row.label}
                                </span>
                            </div>

                            {/* Right Content: Either Text or Yellow Stats */}
                            <div className="sm:col-span-8">
                                {row.text && (
                                    <p className="font-['Inter',sans-serif] text-xs leading-relaxed font-light text-white/75 sm:text-sm">
                                        {row.text}
                                    </p>
                                )}

                                {row.stats && (
                                    <div className="grid grid-cols-3 gap-3 sm:gap-6">
                                        {row.stats.map((stat, sIdx) => (
                                            <div key={sIdx}>
                                                <span className="block font-['Outfit',sans-serif] text-base font-semibold text-[#FECC00] sm:text-xl lg:text-2xl">
                                                    {stat.value}
                                                </span>
                                                <span className="mt-0.5 block font-['Inter',sans-serif] text-[10px] font-light text-white/70 sm:text-xs">
                                                    {stat.label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}