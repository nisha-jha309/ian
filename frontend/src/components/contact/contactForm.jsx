import { useState } from "react";
import { ChevronDown } from "lucide-react";

const defaultAddressLines = [
    "15D One Corporate Park, 10th Floor,",
    "NH-44, Faridabad 121003, Haryana,",
    "India.",
];

const defaultInquiryOptions = [
    "Brand & Creative",
    "Media Planning",
    "Digital & Social",
    "Films & Content",
    "Experiences & Activations",
    "Careers / General",
];

export default function ContactForm({ section }) {
    const [formData, setFormData] = useState({
        inquiryType: "",
        name: "",
        company: "",
        email: "",
        phone: "",
        message: "",
    });

    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const detailsHeading = c.detailsHeading || "CONTACT US";
    const addressLines =
        Array.isArray(c.addressLines) && c.addressLines.length > 0
            ? c.addressLines
            : defaultAddressLines;
    const phoneLabel = c.phoneLabel ?? "Mob:";
    const phoneValue = c.phoneValue || "+91 84484 41277";
    const emailLabel = c.emailLabel ?? "Email:";
    const emailValue = c.emailValue || "info@infinityadvt.com";
    const formHeading = c.formHeading || "I'M INQUIRING";
    const formHeadingItalic = c.formHeadingItalic ?? "ABOUT";
    const inquiryOptions =
        Array.isArray(c.inquiryOptions) && c.inquiryOptions.length > 0
            ? c.inquiryOptions
            : defaultInquiryOptions;
    const submitLabel = c.submitLabel || "CONTACT US";
    const phoneHref = `tel:${phoneValue.replace(/[^\d+]/g, "")}`;

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Form Submitted:", formData);
    };

    return (
        <section className="w-full bg-black font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:px-16 lg:py-[80px] xl:px-[80px]">
                <div className="grid grid-cols-1 gap-10 md:gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
                    {/* Left Column: Contact Details */}
                    <div className="flex flex-col gap-6 border-b border-white/15 pb-8 sm:flex-row sm:justify-between lg:col-span-4 lg:flex-col lg:justify-start lg:border-b-0 lg:pb-0 lg:pt-2">
                        <div>
                            <h3 className="font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-white uppercase sm:text-sm">
                                {detailsHeading}
                            </h3>
                            <p className="mt-3 max-w-[300px] text-xs leading-relaxed font-light text-white/75 sm:mt-4 sm:text-sm xl:text-[15px]">
                                {addressLines.map((line, idx) => (
                                    <span key={idx}>
                                        {line}
                                        {idx < addressLines.length - 1 && <br />}
                                    </span>
                                ))}
                            </p>
                        </div>

                        <div className="space-y-1.5 text-xs font-light text-white/75 sm:text-sm xl:text-[15px]">
                            <p>
                                {phoneLabel}{" "}
                                <a
                                    href={phoneHref}
                                    className="transition-colors duration-200 hover:text-[#FECC00]"
                                >
                                    {phoneValue}
                                </a>
                            </p>
                            <p>
                                {emailLabel}{" "}
                                <a
                                    href={`mailto:${emailValue}`}
                                    className="break-all transition-colors duration-200 hover:text-[#FECC00]"
                                >
                                    {emailValue}
                                </a>
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Inquiry Form */}
                    <div className="lg:col-span-8">
                        <h2 className="mb-6 font-['Outfit',sans-serif] text-xl font-light tracking-wide text-white uppercase sm:mb-8 sm:text-2xl md:text-3xl xl:text-[38px]">
                            {formHeading}{" "}
                            {formHeadingItalic && (
                                <span className="italic">{formHeadingItalic}</span>
                            )}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 lg:space-y-6">
                            {/* Inquiry Select */}
                            <div className="relative">
                                <select
                                    name="inquiryType"
                                    value={formData.inquiryType}
                                    onChange={handleChange}
                                    required
                                    className="w-full appearance-none rounded border border-white/25 bg-black px-3.5 py-3 pr-10 text-xs text-white/85 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                >
                                    <option value="" disabled>
                                        Select...
                                    </option>
                                    {inquiryOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/60" />
                            </div>

                            {/* Name & Company */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:gap-6">
                                <div>
                                    <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-white/75 uppercase sm:mb-2">
                                        NAME <span className="text-[#FECC00]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Full Name"
                                        required
                                        className="w-full rounded border border-white/25 bg-transparent px-3.5 py-3 text-xs text-white placeholder-white/40 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-white/75 uppercase sm:mb-2">
                                        COMPANY <span className="text-[#FECC00]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="company"
                                        value={formData.company}
                                        onChange={handleChange}
                                        placeholder="Company Name"
                                        required
                                        className="w-full rounded border border-white/25 bg-transparent px-3.5 py-3 text-xs text-white placeholder-white/40 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                    />
                                </div>
                            </div>

                            {/* Email & Phone */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:gap-6">
                                <div>
                                    <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-white/75 uppercase sm:mb-2">
                                        EMAIL <span className="text-[#FECC00]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Email Address"
                                        required
                                        className="w-full rounded border border-white/25 bg-transparent px-3.5 py-3 text-xs text-white placeholder-white/40 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[11px] font-medium tracking-wider text-white/75 uppercase sm:mb-2">
                                        PHONE <span className="text-[#FECC00]">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Phone Number"
                                        required
                                        className="w-full rounded border border-white/25 bg-transparent px-3.5 py-3 text-xs text-white placeholder-white/40 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                    />
                                </div>
                            </div>

                            {/* Message */}
                            <div>
                                <textarea
                                    name="message"
                                    rows={5}
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Type your message here"
                                    required
                                    className="w-full resize-none rounded border border-white/25 bg-transparent px-3.5 py-3 text-xs text-white placeholder-white/40 outline-none transition-colors duration-200 focus:border-[#FECC00] sm:px-4 sm:py-3.5 sm:text-sm"
                                />
                            </div>

                            {/* Submit Button (Full-width on mobile, pill on sm+) */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-white/60 px-8 py-3 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-white uppercase transition-colors duration-200 hover:border-[#FECC00] hover:bg-[#FECC00] hover:text-[#111111] sm:w-auto sm:py-3.5"
                                >
                                    {submitLabel}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}