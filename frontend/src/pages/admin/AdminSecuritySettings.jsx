import { useState } from "react";
import {
    ShieldCheck,
    ShieldAlert,
    Copy,
    Check,
    AlertCircle,
    KeyRound,
} from "lucide-react";
import { adminAuthApi } from "../../api/adminApi";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminSecuritySettings() {
    const { admin, refreshAdmin } = useAdminAuth();

    const [setupData, setSetupData] = useState(null);
    const [verifyCode, setVerifyCode] = useState("");
    const [recoveryCodes, setRecoveryCodes] = useState([]);
    const [copied, setCopied] = useState(false);

    const [disablePassword, setDisablePassword] = useState("");
    const [disableCode, setDisableCode] = useState("");
    const [disableUseRecovery, setDisableUseRecovery] = useState(false);

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleStartSetup = async () => {
        setError("");
        setSuccess("");
        setBusy(true);
        try {
            const { data } = await adminAuthApi.setupTwoFactor();
            setSetupData(data);
            setRecoveryCodes([]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to initialize two-factor setup."
            );
        } finally {
            setBusy(false);
        }
    };

    const handleVerifySetup = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setBusy(true);
        try {
            const { data } = await adminAuthApi.verifyTwoFactorSetup(
                verifyCode.trim()
            );
            setRecoveryCodes(data.recoveryCodes || []);
            setSetupData(null);
            setVerifyCode("");
            setSuccess(
                "Two-factor authentication is now enabled. Save your recovery codes immediately."
            );
            await refreshAdmin();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Invalid verification code. Please try again."
            );
        } finally {
            setBusy(false);
        }
    };

    const handleCopyRecoveryCodes = async () => {
        try {
            await navigator.clipboard.writeText(recoveryCodes.join("\n"));
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            // Clipboard API may be blocked in non-HTTPS environments
        }
    };

    const handleDisable = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setBusy(true);
        try {
            const payload = {
                password: disablePassword,
                ...(disableUseRecovery
                    ? { recoveryCode: disableCode.trim() }
                    : { code: disableCode.trim() }),
            };
            await adminAuthApi.disableTwoFactor(payload);
            setDisablePassword("");
            setDisableCode("");
            setRecoveryCodes([]);
            setSuccess("Two-factor authentication has been disabled.");
            await refreshAdmin();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to disable two-factor authentication."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">
                    Security Settings
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                    Configure authenticator-based two-factor authentication (TOTP).
                </p>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {recoveryCodes.length > 0 && (
                <section className="rounded-xl border border-amber-500/40 bg-neutral-900 p-6">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-base font-semibold text-amber-200">
                            Save Your Recovery Codes
                        </h2>
                        <button
                            type="button"
                            onClick={handleCopyRecoveryCodes}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-100 hover:bg-neutral-700"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3.5 w-3.5" />
                                    Copy all
                                </>
                            )}
                        </button>
                    </div>
                    <p className="mt-2 text-sm text-neutral-400">
                        Each code can be used once if you lose access to your authenticator app. These codes will not be shown again.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-4 font-mono text-sm text-white">
                        {recoveryCodes.map((code) => (
                            <div key={code} className="select-all text-center">
                                {code}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="rounded-xl border border-neutral-800 bg-neutral-900 p-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        {admin?.totpEnabled ? (
                            <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                        ) : (
                            <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-300" />
                        )}
                        <div>
                            <h2 className="text-base font-semibold text-white">
                                Two-Factor Authentication (TOTP)
                            </h2>
                            <p className="mt-1 text-sm text-neutral-400">
                                Compatible with Google Authenticator and Microsoft Authenticator.
                            </p>
                        </div>
                    </div>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            admin?.totpEnabled
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-amber-500/15 text-amber-300"
                        }`}
                    >
                        {admin?.totpEnabled ? "Enabled" : "Disabled"}
                    </span>
                </div>

                {!admin?.totpEnabled && !setupData && (
                    <div className="mt-6">
                        <button
                            type="button"
                            onClick={handleStartSetup}
                            disabled={busy}
                            className="cursor-pointer rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
                        >
                            {busy ? "Generating QR code…" : "Set up 2FA"}
                        </button>
                    </div>
                )}

                {!admin?.totpEnabled && setupData && (
                    <div className="mt-6 space-y-5 border-t border-neutral-800 pt-6">
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                            <img
                                src={setupData.qrCodeDataUrl}
                                alt="TOTP Authenticator QR Code"
                                className="h-48 w-48 rounded-lg bg-white p-2"
                            />
                            <div className="space-y-3 text-sm text-neutral-300">
                                <p>
                                    1. Scan this QR code with Google Authenticator or Microsoft Authenticator.
                                </p>
                                <div>
                                    <p className="mb-1 text-xs text-neutral-400">
                                        Or enter this key manually:
                                    </p>
                                    <code className="block break-all rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-xs text-white select-all">
                                        {setupData.manualEntryKey}
                                    </code>
                                </div>
                                <p>
                                    2. Enter the 6-digit code displayed in your app to verify and activate 2FA.
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={handleVerifySetup}
                            className="flex flex-col gap-3 sm:flex-row"
                        >
                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                pattern="\d{6}"
                                required
                                value={verifyCode}
                                onChange={(e) =>
                                    setVerifyCode(
                                        e.target.value.replace(/\D/g, "").slice(0, 6)
                                    )
                                }
                                placeholder="000000"
                                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-center font-mono text-base tracking-[0.35em] text-white outline-none focus:border-emerald-400 sm:w-48"
                            />
                            <button
                                type="submit"
                                disabled={busy}
                                className="cursor-pointer rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:opacity-60"
                            >
                                {busy ? "Verifying…" : "Verify & Enable"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setSetupData(null);
                                    setVerifyCode("");
                                }}
                                className="cursor-pointer rounded-lg border border-neutral-700 px-4 py-2.5 text-sm text-neutral-300 hover:bg-neutral-800"
                            >
                                Cancel
                            </button>
                        </form>
                    </div>
                )}

                {admin?.totpEnabled && (
                    <form
                        onSubmit={handleDisable}
                        className="mt-6 space-y-4 border-t border-neutral-800 pt-6"
                    >
                        <p className="text-sm text-neutral-400">
                            To disable two-factor authentication, reauthenticate with your password and a valid verification code. Other active sessions will be revoked.
                        </p>

                        <div>
                            <label
                                htmlFor="disable-password"
                                className="mb-1.5 block text-sm font-medium text-neutral-300"
                            >
                                Current password
                            </label>
                            <input
                                id="disable-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={disablePassword}
                                onChange={(e) => setDisablePassword(e.target.value)}
                                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-neutral-400"
                                placeholder="••••••••••••"
                            />
                        </div>

                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label
                                    htmlFor="disable-code"
                                    className="block text-sm font-medium text-neutral-300"
                                >
                                    {disableUseRecovery
                                        ? "Recovery code"
                                        : "6-digit authenticator code"}
                                </label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDisableUseRecovery((prev) => !prev);
                                        setDisableCode("");
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-neutral-400 hover:text-white"
                                >
                                    <KeyRound className="h-3 w-3" />
                                    {disableUseRecovery
                                        ? "Use authenticator"
                                        : "Use recovery code"}
                                </button>
                            </div>
                            <input
                                id="disable-code"
                                type="text"
                                required
                                value={disableCode}
                                onChange={(e) =>
                                    setDisableCode(
                                        disableUseRecovery
                                            ? e.target.value
                                            : e.target.value.replace(/\D/g, "").slice(0, 6)
                                    )
                                }
                                placeholder={
                                    disableUseRecovery ? "XXXX-XXXX-XXXX" : "000000"
                                }
                                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-neutral-400"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={busy}
                            className="cursor-pointer rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/25 disabled:opacity-60"
                        >
                            {busy ? "Disabling…" : "Disable 2FA"}
                        </button>
                    </form>
                )}
            </section>
        </div>
    );
}
