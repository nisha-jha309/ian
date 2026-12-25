import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function formatInsightDate(value) {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function mapInsight(item) {
    if (!item) return null;
    return {
        id: item._id || item.slug,
        slug: item.slug || "",
        title: item.title || "",
        category: item.category || "",
        date: formatInsightDate(item.publishedAt || item.createdAt),
        readTime: item.readTime || "",
        author: item.author || "",
        image: resolveMediaUrl(item.coverImage),
        content: Array.isArray(item.content) ? item.content : [],
    };
}

export default function InsightDetail() {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        website: "",
        comment: "",
        saveInfo: false,
    });

    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        setSubmitted(false);
        let cancelled = false;
        setLoading(true);

        axios
            .get(`${API_BASE_URL}/public/insights/${encodeURIComponent(slug || "")}`)
            .then(({ data }) => {
                if (cancelled) return;
                setPost(mapInsight(data?.data));
            })
            .catch(() => {
                if (!cancelled) setPost(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Comment Posted:", { slug, ...formData });
        setSubmitted(true);
        setFormData({
            fullName: "",
            email: "",
            website: "",
            comment: "",
            saveInfo: false,
        });
    };

    if (loading) {
        return (
            <main className="min-h-[60vh] w-full bg-white font-['Inter',sans-serif] text-[#111111]">
                <div className="w-full bg-[#111111]">
                    <div className="mx-auto w-full max-w-[1820px] px-4 py-6 sm:px-6 sm:py-8 md:px-10 lg:px-16 lg:py-10 xl:px-[100px]">
                        <Link
                            to="/insights"
                            className="inline-block font-['Outfit',sans-serif] text-[44px] leading-none font-semibold tracking-tight text-[#FECC00] uppercase sm:text-[68px] md:text-[84px] lg:text-[104px] xl:text-[124px]"
                        >
                            INSIGHTS
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    if (!post) {
        return (
            <main className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-4 text-center font-['Outfit',sans-serif]">
                <h1 className="text-2xl font-semibold text-[#111111] sm:text-3xl">
                    Insight Not Found
                </h1>
                <Link
                    to="/insights"
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#FECC00] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#FECC00]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Insights
                </Link>
            </main>
        );
    }

    return (
        <main className="w-full bg-white font-['Inter',sans-serif] text-[#111111]">
            {/* Top Black Banner with Yellow INSIGHTS Heading */}
            <div className="w-full bg-[#111111]">
                <div className="mx-auto w-full max-w-[1820px] px-4 py-6 sm:px-6 sm:py-8 md:px-10 lg:px-16 lg:py-10 xl:px-[100px]">
                    <Link
                        to="/insights"
                        className="inline-block font-['Outfit',sans-serif] text-[44px] leading-none font-semibold tracking-tight text-[#FECC00] uppercase sm:text-[68px] md:text-[84px] lg:text-[104px] xl:text-[124px]"
                    >
                        INSIGHTS
                    </Link>
                </div>
            </div>

            {/* Centered Article Container */}
            <article className="mx-auto w-full max-w-[1160px] px-4 py-8 sm:px-6 sm:py-12 md:px-10 lg:px-12 lg:py-16">
                {/* Title & Meta Info */}
                <header>
                    <h1 className="font-['Outfit',sans-serif] text-[22px] leading-[1.2] font-normal tracking-tight text-[#111111] uppercase sm:text-[30px] md:text-[36px] lg:text-[42px] xl:text-[46px]">
                        {post.title}
                    </h1>

                    <p className="mt-2.5 text-[11px] font-medium text-[#333333] sm:mt-3 sm:text-xs md:text-sm">
                        {post.date}
                        <span className="mx-2 text-black/30">|</span>
                        {post.readTime}
                        <span className="mx-2 text-black/30">|</span>
                        {post.author}
                    </p>
                </header>

                {/* Featured Image */}
                <div className="mt-5 w-full overflow-hidden bg-[#EEEEEE] sm:mt-7 lg:mt-9">
                    <img
                        src={post.image}
                        alt={post.title}
                        className="aspect-[16/10] w-full object-cover sm:aspect-[16/9]"
                    />
                </div>

                {/* Article Body */}
                <div className="mt-7 space-y-5 text-[13px] leading-[1.75] font-normal text-[#333333] sm:mt-9 sm:space-y-6 sm:text-[15px] lg:mt-11 lg:text-[16px] lg:leading-[1.85]">
                    {post.content.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>

                {/* Leave a Reply Section */}
                <section className="mt-12 border-t border-black/10 pt-8 sm:mt-14 sm:pt-10 lg:mt-16">
                    <h2 className="font-['Outfit',sans-serif] text-lg font-medium text-[#111111] sm:text-xl lg:text-2xl">
                        Leave a Reply
                    </h2>

                    {submitted && (
                        <p className="mt-3 text-xs font-medium text-green-700 sm:text-sm">
                            Thank you! Your comment has been submitted.
                        </p>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="mt-5 space-y-4 sm:mt-6 sm:space-y-5"
                    >
                        {/* Full Name, Email, Website */}
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:gap-5">
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Full Name*"
                                required
                                className="w-full rounded-sm bg-[#F3F3F3] px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#555555] outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-[#FECC00] sm:px-4 sm:py-3 sm:text-sm"
                            />

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email*"
                                required
                                className="w-full rounded-sm bg-[#F3F3F3] px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#555555] outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-[#FECC00] sm:px-4 sm:py-3 sm:text-sm"
                            />

                            <input
                                type="url"
                                name="website"
                                value={formData.website}
                                onChange={handleChange}
                                placeholder="Website"
                                className="w-full rounded-sm bg-[#F3F3F3] px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#555555] outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-[#FECC00] sm:px-4 sm:py-3 sm:text-sm"
                            />
                        </div>

                        {/* Comment Box */}
                        <textarea
                            name="comment"
                            rows={6}
                            value={formData.comment}
                            onChange={handleChange}
                            placeholder="Comment*"
                            required
                            className="w-full resize-none rounded-sm bg-[#F3F3F3] px-3.5 py-3 text-xs text-[#111111] placeholder-[#555555] outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                        />

                        {/* Save Info Checkbox */}
                        <label className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-snug text-[#666666] sm:items-center sm:text-xs">
                            <input
                                type="checkbox"
                                name="saveInfo"
                                checked={formData.saveInfo}
                                onChange={handleChange}
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#111111] sm:mt-0"
                            />
                            <span>
                                Save my name, email, and website in this browser for the next
                                time I comment.
                            </span>
                        </label>

                        {/* Post Comment Button */}
                        <div className="pt-1">
                            <button
                                type="submit"
                                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-[#111111] bg-[#FECC00] px-7 py-2.5 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-[#111111] hover:text-[#FECC00] sm:w-auto sm:px-8 sm:py-3"
                            >
                                POST COMMENT
                            </button>
                        </div>
                    </form>
                </section>
            </article>
        </main>
    );
}