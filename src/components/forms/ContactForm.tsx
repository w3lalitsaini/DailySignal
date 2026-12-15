import React, { useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw, Send, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "Editorial Pitch / Story Tip",
    message: "",
    website: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = "Please provide your name.";
    if (!formData.email.trim()) errs.email = "Please provide your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errs.email = "Please provide a valid email address.";
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = "Message must be at least 10 characters long.";
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus("submitting");
    setServerError("");

    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      setStatus("submitted");
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error ? err.message : "Failed to deliver message. Please try again.");
    }
  };

  if (status === "submitted") {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-[#141413] dark:text-[#f0f6fc] mb-2">Message Delivered</h3>
        <p className="text-sm text-[#57534e] dark:text-[#8b949e] max-w-md mx-auto mb-5 leading-relaxed">
          Thank you, <strong>{formData.name}</strong>. Your dispatch regarding &ldquo;<em>{formData.subject}</em>&rdquo; has been logged in the DailySignal newsroom inbox.
        </p>
        <button
          onClick={() => {
            setFormData({ name: "", email: "", subject: "Editorial Pitch / Story Tip", message: "", website: "" });
            setStatus("idle");
          }}
          className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-teal-700 text-white hover:bg-teal-800 transition cursor-pointer"
        >
          Send Another Dispatch
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 p-3.5 rounded-xl bg-[#f3f1eb] dark:bg-[#161b22] border border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <span className="font-semibold text-[#141413] dark:text-[#f0f6fc]">Direct DailySignal Newsroom Desk</span>
        </div>
        <span className="text-[10px] font-mono text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-800 font-semibold">
          ENCRYPTED INBOX
        </span>
      </div>

      {status === "error" && (
        <div className="mb-5 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-900 dark:text-red-300 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold mb-0.5">Delivery Issue:</strong>
            <p>{serverError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="website"
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">
              Your Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Vikramaditya Roy"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="name@domain.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">Subject</label>
          <select
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          >
            <option value="Editorial Pitch / Story Tip">Editorial Pitch / Story Tip</option>
            <option value="Correction / Errata Report">Correction / Errata Report</option>
            <option value="Syndication & Licensing Inquiry">Syndication &amp; Licensing Inquiry</option>
            <option value="Advertising & Sponsorship">Advertising &amp; Sponsorship</option>
            <option value="General Feedback">General Feedback</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">
            Message Details &amp; Context <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Detail your story pitch, technical findings, or inquiry..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
          {errors.message && <p className="text-[11px] text-red-600 mt-1">{errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-teal-700 hover:bg-teal-800 text-white transition disabled:opacity-60 cursor-pointer"
        >
          {status === "submitting" ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Send to Newsroom</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
