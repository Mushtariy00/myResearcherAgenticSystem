"use client";

import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSignInForm } from "@/components/auth/use-sign-in-form";
import { Label } from "@/components/ui/label";
import { guestHref } from "@/lib/ui-version";
import { cn } from "@/lib/utils";
import { GlassCard } from "@/studio/components/effects/glass-card";
import { ShimmerButton } from "@/studio/components/effects/shimmer-button";
import { OUTLINE_BUTTON } from "@/studio/lib/ui";
import { PasswordInput, StudioInput } from "./fields";
import { FormAlert } from "./form-alert";

/**
 * Studio sign-in: the same sign-in logic, validation and error messages as Classic
 * (useSignInForm), in a glass card. Goes to `next` (already checked) when it succeeds.
 * `guest` and `guestUnavailable` work as in Classic's LoginForm.
 */
export function StudioLoginForm({
  next,
  guest = false,
  guestUnavailable = false,
}: {
  next: string;
  guest?: boolean;
  guestUnavailable?: boolean;
}) {
  const t = useTranslations("auth");
  const { pending, error, onSubmit } = useSignInForm(next);
  const alert = error
    ? t(`errors.${error}`)
    : guestUnavailable
      ? t("login.guestUnavailable")
      : null;

  return (
    <GlassCard className="w-full max-w-[25rem] p-6 sm:p-8">
      <div className="mb-6 grid gap-1.5">
        <h1 className="studio-display text-2xl text-foreground">{t("login.title")}</h1>
        <p className="text-sm text-pretty text-muted-foreground">{t("login.description")}</p>
      </div>
      {/* POST: a press before the page's script runs must not put the password in the URL. */}
      <form method="post" onSubmit={onSubmit} className="grid gap-5" aria-busy={pending}>
        <FormAlert message={alert} />
        <div className="grid gap-2">
          <Label htmlFor="studio-login-email">{t("fields.email")}</Label>
          <StudioInput
            id="studio-login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            autoFocus
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="studio-login-password">{t("fields.password")}</Label>
          <PasswordInput
            id="studio-login-password"
            name="password"
            autoComplete="current-password"
            required
          />
        </div>
        <ShimmerButton type="submit" size="lg" disabled={pending} className="mt-1 w-full">
          {pending ? (
            <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-none" />
          ) : null}
          {pending ? t("login.submitting") : t("login.submit")}
          {!pending && <ArrowRightIcon aria-hidden />}
        </ShimmerButton>
        <p className="text-xs leading-relaxed text-muted-foreground">{t("login.help")}</p>
      </form>
      {guest && (
        <div className="mt-6 grid gap-2 border-t border-border/60 pt-5">
          {/* A full page load: the guest entry is a route, and the tab starts afresh. */}
          <a href={guestHref(next)} className={cn(OUTLINE_BUTTON, "w-full")}>
            {t("login.guest")}
          </a>
          <p className="text-xs leading-relaxed text-muted-foreground">{t("login.guestHint")}</p>
        </div>
      )}
    </GlassCard>
  );
}
