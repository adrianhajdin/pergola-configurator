"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  ContactSchema,
  type PergolaConfig,
  type PriceBreakdown,
  type Contact,
} from "@pergola/shared";
import { submitQuote } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Field, TextAreaField } from "@/components/ui/Field";

interface QuoteFormProps {
  config: PergolaConfig;
  price: PriceBreakdown;
  onClose: () => void;
}

type Errors = Partial<Record<keyof Contact, string>>;

export function QuoteForm({ config, price, onClose }: QuoteFormProps) {
  const [errors, setErrors] = useState<Errors>({});

  const mutation = useMutation({
    mutationFn: submitQuote,
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const candidate = {
      fullName: String(form.get("fullName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      postalCode: String(form.get("postalCode") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    const parsed = ContactSchema.safeParse(candidate);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Contact;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ contact: parsed.data, config, priceSnapshot: price });
  }

  if (mutation.isSuccess) {
    return (
      <div className="rounded-card border border-sand-200 bg-white p-6 text-center">
        <h3 className="text-[1.75rem]">Request received</h3>
        <p className="mt-2 text-stone-700">
          Your reference is{" "}
          <span className="font-medium text-clay-600">
            {mutation.data.reference}
          </span>
          . Our team will be in touch shortly.
        </p>
        <Button className="mt-5" variant="secondary" onClick={onClose}>
          Back to configurator
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-card border border-sand-200 bg-white p-6"
      noValidate
    >
      <h3 className="text-[1.75rem]">Request a quote</h3>
      <p className="mt-1 text-[0.9375rem] text-stone-500">
        We&apos;ll send a detailed quote for your configured pergola.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <Field label="Full name" name="fullName" error={errors.fullName} autoComplete="name" />
        <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Phone (optional)" name="phone" error={errors.phone} autoComplete="tel" />
          <Field
            label="Postcode (optional)"
            name="postalCode"
            error={errors.postalCode}
            autoComplete="postal-code"
          />
        </div>
        <TextAreaField label="Message (optional)" name="message" error={errors.message} />
      </div>

      {mutation.isError && (
        <p className="mt-3 text-[0.875rem] text-clay-600" role="alert">
          Something went wrong submitting your request. Please try again.
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button type="submit" loading={mutation.isPending}>
          Send request
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
