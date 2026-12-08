import { isAuthError } from "@supabase/supabase-js";

export function getAuthErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const code = isAuthError(error) ? error.code : undefined;
  const lower = message.toLowerCase();

  if (
    (isAuthError(error) && error.name === "AuthRetryableFetchError") ||
    lower.includes("network request failed") ||
    lower.includes("failed to fetch") ||
    lower.includes("network")
  ) {
    return "Can't reach the server. Check your internet connection and try again.";
  }

  if (code === "invalid_credentials" || lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }

  if (code === "email_not_confirmed" || lower.includes("email not confirmed")) {
    return "Please confirm your email first. Check your inbox for the confirmation link.";
  }

  if (code === "weak_password" || lower.includes("password should")) {
    return "That password is too weak. Use at least 8 characters with a mix of letters, numbers and symbols.";
  }

  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    lower.includes("already registered")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || lower.includes("rate limit")) {
    return "Too many attempts. Please wait a minute and try again.";
  }

  if (code === "email_address_invalid") {
    return "That email address isn't accepted. Please use a different one.";
  }

  return message || "Something went wrong. Please try again.";
}
