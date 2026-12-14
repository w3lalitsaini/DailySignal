"use client";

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
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">Message Delivered</h3>
        <p className="text-sm text-stone-600 max-w-md mx-auto mb-5 leading-relaxed">
          Thank you, <strong>{formData.name}</strong>. Your dispatch regarding &ldquo;<em>{formData.subject}</em>&rdquo; has been logged in the DailySignal newsroom inbox.
        </p>
        <button
          onClick={() => {
            setFormData({ name: "", email: "", subject: "Editorial Pitch / Story Tip", message: "", website: "" });
            setStatus("idle");
          }}
          className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition cursor-pointer"
        >
          Send Another Dispatch
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs text-stone-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="font-semibold text-stone-900">Direct DailySignal Newsroom Desk</span>
        </div>
        <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
          ENCRYPTED INBOX
        </span>
      </div>

      {status === "error" && (
        <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-3">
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
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              Your Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Vikramaditya Roy"
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border ${
                errors.name ? "border-red-400" : "border-stone-200"
              } bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400`}
            />
            {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="name@domain.com"
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border ${
                errors.email ? "border-red-400" : "border-stone-200"
              } bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400`}
            />
            {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">Subject</label>
          <select
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-200 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400"
          >
            <option value="Editorial Pitch / Story Tip">Editorial Pitch / Story Tip</option>
            <option value="Correction / Errata Report">Correction / Errata Report</option>
            <option value="Syndication & Licensing Inquiry">Syndication & Licensing Inquiry</option>
            <option value="Advertising & Sponsorship">Advertising & Sponsorship</option>
            <option value="General Feedback">General Feedback</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Message Details & Context <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Detail your story pitch, technical findings, or inquiry..."
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg border ${
              errors.message ? "border-red-400" : "border-stone-200"
            } bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400`}
          />
          {errors.message && <p className="text-[11px] text-red-600 mt-1">{errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition disabled:opacity-60 cursor-pointer"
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
