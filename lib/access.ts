export function isProAccess(
  subscriptionStatus: string | null | undefined,
  trialEndsAt: string | null | undefined
): boolean {
  if (subscriptionStatus === "active") {
    return true;
  }

  if (subscriptionStatus === "trial" && trialEndsAt) {
    return new Date(trialEndsAt).getTime() > Date.now();
  }

  return false;
}
