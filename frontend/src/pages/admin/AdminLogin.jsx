import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Lock, ShieldCheck, KeyRound, AlertCircle } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminLogin() {
    const { isAuthenticated, loading, sessionExpired, login, verifyTwoFactor } =
        useAdminAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState("credentials"); // "credentials" | "twoFactor"
    const [useRecoveryCode, setUseRecoveryCode] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [totpCode, setTotpCode] = useState("");
    const [recoveryCode, setRecoveryCode] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-300">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/admin" replace />;
    }

    const handleCredentialSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const result = await login({ email, password });
            setPassword("");

            if (result.requiresTwoFactor) {
                setStep("twoFactor");
            } else {
                navigate("/admin", { replace: true });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to sign in. Please check your credentials."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleTwoFactorSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const payload = useRecoveryCode
                ? { recoveryCode: recoveryCode.trim() }
                : { code: totpCode.trim() };

            await verifyTwoFactor(payload);
            navigate("/admin", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Invalid verification code. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12 text-neutral-100">
            <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8 shadow-2xl">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800">
                        {step === "credentials" ? (
                            <Lock className="h-5 w-5 text-white" />
                        ) : (
                            <ShieldCheck className="h-5 w-5 text-emerald-400" />
                        )}
                    </div>
                    <h1 className="text-xl font-semibold tracking-tight text-white">
                        {step === "credentials"
                            ? "Administrator Sign In"
                            : "Two-Factor Verification"}
                    </h1>
                    <p className="mt-1.5 text-sm text-neutral-400">
                        {step === "credentials"
                            ? "Restricted access for CMS administration."
                            : useRecoveryCode
                              ? "Enter one of your single-use recovery codes."
                              : "Enter the 6-digit code from your authenticator app."}
                    </p>
                </div>

                {sessionExpired && step === "credentials" && (
                    <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>Your session has expired. Please sign in again.</span>
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
                    >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {step === "credentials" ? (
                    <form onSubmit={handleCredentialSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="admin-email"
                                className="mb-1.5 block text-sm font-medium text-neutral-300"
                            >
                                Email address
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                autoComplete="username"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-neutral-400"
                                placeholder="admin@example.com"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                className="mb-1.5 block text-sm font-medium text-neutral-300"
                            >
                                Password
                            </label>
                            <input
                                id="admin-password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-neutral-400"
                                placeholder="••••••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full cursor-pointer rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Signing in…" : "Continue"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                        {!useRecoveryCode ? (
                            <div>
                                <label
                                    htmlFor="totp-code"
                                    className="mb-1.5 block text-sm font-medium text-neutral-300"
                                >
                                    6-digit authenticator code
                                </label>
                                <input
                                    id="totp-code"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    maxLength={6}
                                    pattern="\d{6}"
                                    required
                                    value={totpCode}
                                    onChange={(e) =>
                                        setTotpCode(
                                            e.target.value.replace(/\D/g, "").slice(0, 6)
                                        )
                                    }
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-white outline-none focus:border-emerald-400"
                                    placeholder="000000"
                                />
                            </div>
                        ) : (
                            <div>
                                <label
                                    htmlFor="recovery-code"
                                    className="mb-1.5 block text-sm font-medium text-neutral-300"
                                >
                                    Recovery code
                                </label>
                                <input
                                    id="recovery-code"
                                    type="text"
                                    required
                                    value={recoveryCode}
                                    onChange={(e) => setRecoveryCode(e.target.value)}
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-center font-mono text-sm tracking-widest text-white uppercase outline-none focus:border-emerald-400"
                                    placeholder="XXXX-XXXX-XXXX"
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full cursor-pointer rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Verifying…" : "Verify & Sign In"}
                        </button>

                        <div className="flex items-center justify-between pt-2 text-xs text-neutral-400">
                            <button
                                type="button"
                                onClick={() => {
                                    setUseRecoveryCode((prev) => !prev);
                                    setError("");
                                    setTotpCode("");
                                    setRecoveryCode("");
                                }}
                                className="inline-flex cursor-pointer items-center gap-1.5 hover:text-white"
                            >
                                <KeyRound className="h-3.5 w-3.5" />
                                {useRecoveryCode
                                    ? "Use authenticator app"
                                    : "Use recovery code"}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setStep("credentials");
                                    setUseRecoveryCode(false);
                                    setError("");
                                    setTotpCode("");
                                    setRecoveryCode("");
                                }}
                                className="cursor-pointer hover:text-white"
                            >
                                Back to login
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
