"use client";

import { AlertCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { guestHref } from "@/lib/ui-version";
import { useSignInForm } from "./use-sign-in-form";

/**
 * `guest`: guest access is on (lib/guest.ts), so a link signs visitors in without a password.
 * `guestUnavailable`: the guest entry just failed and sent the visitor here.
 */
export function LoginForm({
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
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-lg">{t("login.title")}</CardTitle>
        <CardDescription>{t("login.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* POST: a press before the page's script runs must not put the password in the URL. */}
        <form method="post" onSubmit={onSubmit} className="grid gap-4">
          {alert && (
            <Alert variant="destructive">
              <AlertCircleIcon aria-hidden />
              <AlertDescription>{alert}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="login-email">{t("fields.email")}</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              autoFocus
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="login-password">{t("fields.password")}</Label>
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? t("login.submitting") : t("login.submit")}
          </Button>
          <p className="text-xs text-muted-foreground">{t("login.help")}</p>
        </form>
        {guest && (
          <div className="mt-4 grid gap-2 border-t pt-4">
            {/* A full page load: the guest entry is a route, and the tab starts afresh. */}
            <a
              href={guestHref(next)}
              className={buttonVariants({ variant: "outline", className: "w-full" })}
            >
              {t("login.guest")}
            </a>
            <p className="text-xs text-muted-foreground">{t("login.guestHint")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
