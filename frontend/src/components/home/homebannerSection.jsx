import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import hero from "../../assets/images/home/banner/hero.webp";
import { resolveCmsMedia } from "../../hooks/usePublicPage";

const defaultSlides = [
    {
        id: 1,
        type: "image",
        src: hero,
        poster: "/banner/infinity-poster.jpg",
        highlight: "28+",
        subtitle: "Years of Existence",
    },
    {
        id: 2,
        type: "image",
        src: hero,
        alt: "Infinity Advertising Campaign",
        highlight: "500+",
        subtitle: "Brands Built Across India",
    },
    {
        id: 3,
        type: "image",
        src: hero,
        poster: "/banner/agency-poster.jpg",
        highlight: "",
        subtitle: "",
    },
];

export default function HomeBanner({ section }) {
    const slides =
        Array.isArray(section?.content?.slides) && section.content.slides.length > 0
            ? section.content.slides.map((slide, idx) => ({
                  id: slide.id || idx + 1,
                  type: slide.type === "video" ? "video" : "image",
                  src: resolveCmsMedia(slide.media, hero),
                  poster: slide.poster ? resolveCmsMedia(slide.poster, "") : undefined,
                  alt: slide.alt || slide.subtitle || "Home Banner",
                  highlight: slide.highlight || "",
                  subtitle: slide.subtitle || "",
              }))
            : defaultSlides;

    const [current, setCurrent] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const videoRefs = useRef([]);
    const touchStartX = useRef(0);

    useEffect(() => {
        if (current >= slides.length) setCurrent(0);
    }, [current, slides.length]);

    const isFirstSlide = current === 0;
    const isLastSlide = current >= slides.length - 1;
    const currentSlide = slides[current] || slides[0];

    const prevSlide = () => {
        if (!isFirstSlide) setCurrent((prev) => prev - 1);
    };

    const nextSlide = () => {
        if (!isLastSlide) setCurrent((prev) => prev + 1);
    };

    // Slide change hone par purani video pause aur nayi video auto-play
    useEffect(() => {
        videoRefs.current.forEach((video, idx) => {
            if (!video) return;
            if (idx === current) {
                video
                    .play()
                    .then(() => setIsPlaying(true))
                    .catch(() => setIsPlaying(false));
            } else {
                video.pause();
            }
        });
    }, [current]);

    // Center Play/Pause button handler
    const togglePlayPause = () => {
        const activeVideo = videoRefs.current[current];
        if (!activeVideo) return;

        if (activeVideo.paused) {
            activeVideo.play().then(() => setIsPlaying(true));
        } else {
            activeVideo.pause();
            setIsPlaying(false);
        }
    };

    // Mobile Touch Swipe
    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e) => {
        const diff = touchStartX.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            if (diff > 0 && !isLastSlide) nextSlide();
            if (diff < 0 && !isFirstSlide) prevSlide();
        }
    };

    if (section?.isVisible === false) return null;

    return (
        <section
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative h-[calc(100svh-64px)] w-full overflow-hidden bg-[#111111] font-['Outfit',sans-serif] sm:h-[calc(100svh-72px)] lg:h-[calc(100svh-80px)]"
        >
            {/* Horizontal Slide Track */}
            <div
                style={{ transform: `translateX(-${current * 100}%)` }}
                className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            >
                {slides.map((slide, index) => (
                    <div
                        key={slide.id}
                        className="relative h-full w-full shrink-0 overflow-hidden"
                    >
                        {/* Background Video or Image */}
                        {slide.type === "video" ? (
                            <video
                                ref={(el) => (videoRefs.current[index] = el)}
                                src={slide.src}
                                poster={slide.poster}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <img
                                src={slide.src}
                                alt={slide.alt || slide.subtitle || "Home Banner"}
                                draggable={false}
                                className="h-full w-full select-none object-cover"
                            />
                        )}

                        {/* Subtle Dark Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/15" />

                        {/* Text Overlay (Optional) */}
                        {/* {(slide.highlight || slide.subtitle) && (
                            <div className="pointer-events-none absolute inset-0 mx-auto flex w-full max-w-[1820px] items-end justify-center px-12 pb-12 sm:px-16 sm:pb-16 lg:items-center lg:justify-end lg:px-20 lg:pb-0 xl:px-28">
                                <div className="flex flex-col items-center text-center lg:items-end lg:text-right">
                                    {slide.highlight && (
                                        <span className="text-[64px] leading-none font-bold tracking-tight text-[#FECC00] drop-shadow-md sm:text-[96px] md:text-[120px] lg:text-[140px] xl:text-[170px]">
                                            {slide.highlight}
                                        </span>
                                    )}
                                    {slide.subtitle && (
                                        <h1 className="mt-2 text-[28px] leading-tight font-semibold tracking-tight text-white drop-shadow-md sm:text-[42px] md:text-[54px] lg:text-[64px] xl:text-[76px]">
                                            {slide.subtitle}
                                        </h1>
                                    )}
                                </div>
                            </div>
                        )} */}
                    </div>
                ))}
            </div>

            {/* Center Play / Pause Button (Sirf Video Slides ke liye) */}
            {currentSlide.type === "video" && (
                <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                    className="absolute top-1/2 left-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FECC00] text-[#111111] shadow-lg transition-transform duration-300 hover:scale-110 sm:h-16 sm:w-16"
                >
                    {isPlaying ? (
                        <Pause className="h-6 w-6 fill-current sm:h-7 sm:w-7" />
                    ) : (
                        <Play className="ml-0.5 h-6 w-6 fill-current sm:h-7 sm:w-7" />
                    )}
                </button>
            )}

            {/* Left Arrow (Auto-hides on first slide) */}
            {!isFirstSlide && (
                <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="absolute top-1/2 left-2 z-20 -translate-y-1/2 cursor-pointer p-2 text-white/85 transition-colors duration-200 hover:text-[#FECC00] sm:left-4 lg:left-6"
                >
                    <ChevronLeft className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.8} />
                </button>
            )}

            {/* Right Arrow (Auto-hides on last slide) */}
            {!isLastSlide && (
                <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="absolute top-1/2 right-2 z-20 -translate-y-1/2 cursor-pointer p-2 text-white/85 transition-colors duration-200 hover:text-[#FECC00] sm:right-4 lg:right-6"
                >
                    <ChevronRight className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.8} />
                </button>
            )}
        </section>
    );
}