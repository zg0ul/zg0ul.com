"use client";

import { useState } from "react";
import { ArrowRight, Check, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { usePageTracking } from "@/components/AnalyticsTracker";
import { cn } from "@/lib/utils";

interface FormData {
  name: string;
  email: string;
  message: string;
}
type FormErrors = Partial<Record<keyof FormData, string>>;

const MAX_MESSAGE_LENGTH = 1000;
const MIN_MESSAGE_LENGTH = 10;
const STORAGE_KEY = "portfolio_contact_submissions";
const RATE_WINDOW = 15 * 60 * 1000;

function validate(f: FormData): FormErrors {
  const e: FormErrors = {};
  const name = f.name.trim();
  if (!name) e.name = "Name is required";
  else if (name.length < 2) e.name = "Name must be at least 2 characters";
  else if (name.length > 50) e.name = "Name must be less than 50 characters";
  // Any script's letters (Arabic names included), spaces, dots, hyphens, apostrophes.
  else if (!/^[\p{L}\s.'-]+$/u.test(name))
    e.name = "Name can only contain letters";

  if (!f.email.trim()) e.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    e.email = "Please enter a valid email address";
  else if (f.email.length > 100)
    e.email = "Email must be less than 100 characters";

  const msg = f.message.trim();
  if (!msg) e.message = "Message is required";
  else if (msg.length < MIN_MESSAGE_LENGTH)
    e.message = `Message must be at least ${MIN_MESSAGE_LENGTH} characters`;
  return e;
}

function recentSubmissions(now: number): number[] {
  try {
    const all: number[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return all.filter((t) => now - t < RATE_WINDOW);
  } catch {
    return [];
  }
}

const field =
  "w-full rounded-2xl border bg-surface-2 px-5 py-4 text-base text-foreground placeholder:text-faint transition-colors outline-none focus:border-neon";

export default function ContactForm({ email }: { email: string }) {
  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const { isCopied, copyToClipboard } = useCopyToClipboard({ timeout: 2000 });
  const { trackFormSubmission, trackCustomEvent } = usePageTracking();

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "message" && value.length > MAX_MESSAGE_LENGTH) return;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name as keyof FormData])
      setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    const recent = recentSubmissions(now);
    if (recent.length >= 3) {
      const mins = Math.ceil(
        (RATE_WINDOW - (now - Math.min(...recent))) / 60000,
      );
      toast.error(
        `Please wait ${mins} minutes before sending another message.`,
      );
      return;
    }
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify([...recent, now]));
        } catch {}
        trackFormSubmission("contact_form", true);
        trackCustomEvent("contact_form_success", {
          form_type: "contact",
          message_length: form.message.length,
          has_name: !!form.name.trim(),
        });
        toast.success("Message sent. I'll get back to you soon.");
        setForm({ name: "", email: "", message: "" });
      } else {
        trackFormSubmission("contact_form", false);
        trackCustomEvent("contact_form_error", {
          error_type: res.status === 429 ? "rate_limit" : "server_error",
          status_code: res.status,
        });
        toast.error(
          res.status === 429
            ? "Too many requests. Please try again later, or email me directly."
            : result.error || "Failed to send message. Please try again.",
        );
      }
    } catch {
      toast.error("Something went wrong. Please email me directly.");
    } finally {
      setSending(false);
    }
  };

  const copyEmail = async () => {
    const ok = await copyToClipboard(email);
    trackCustomEvent(ok ? "email_copied" : "email_copy_failed", {
      email,
      source: "contact_form",
    });
    if (ok) toast.success("Email copied");
  };

  return (
    <div className="bcard text-left md:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label mb-2">Or write to me directly</p>
          <a
            className="mail font-display text-foreground text-[clamp(22px,3vw,30px)] font-semibold tracking-tight"
            href={`mailto:${email}`}
          >
            {email}
          </a>
        </div>
        <button type="button" onClick={copyEmail} className="btn btn-g btn-sm">
          {isCopied ? (
            <Check className="text-neon size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {isCopied ? "Copied" : "Copy email"}
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          {(["name", "email"] as const).map((k) => (
            <div key={k}>
              <label htmlFor={`cf-${k}`} className="label mb-2 block">
                {k === "name" ? "Name" : "Email"}
              </label>
              <input
                id={`cf-${k}`}
                name={k}
                type={k === "email" ? "email" : "text"}
                autoComplete={k}
                value={form[k]}
                onChange={onChange}
                aria-invalid={!!errors[k]}
                aria-describedby={errors[k] ? `cf-${k}-err` : undefined}
                placeholder={k === "name" ? "Your name" : "you@example.com"}
                className={cn(
                  field,
                  errors[k] ? "border-red-400/60" : "border-line",
                )}
              />
              {errors[k] && (
                <p id={`cf-${k}-err`} className="mt-2 text-sm text-red-300">
                  {errors[k]}
                </p>
              )}
            </div>
          ))}
        </div>
        <div>
          <label htmlFor="cf-message" className="label mb-2 block">
            Message
          </label>
          <textarea
            id="cf-message"
            name="message"
            rows={5}
            value={form.message}
            onChange={onChange}
            aria-invalid={!!errors.message}
            aria-describedby="cf-message-meta"
            placeholder="What are you building, and when do you need it?"
            className={cn(
              field,
              "resize-none",
              errors.message ? "border-red-400/60" : "border-line",
            )}
          />
          <div
            id="cf-message-meta"
            className="mt-2 flex justify-between gap-4 text-sm"
          >
            <span className="text-red-300">{errors.message}</span>
            <span className="text-faint font-mono text-xs">
              {form.message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        </div>
        <div>
          <button
            type="submit"
            disabled={sending}
            className="btn btn-p disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {sending ? "Sending…" : "Send message"}
            {!sending && (
              <ArrowRight
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
