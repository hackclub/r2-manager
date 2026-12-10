type Identity = { email: string; emailVerified: boolean };
type Permission = { allowed: boolean; admin: boolean; can_create?: boolean | null };

// Signing in never grants access to a bucket: membership is checked separately.
export function accessAllowed(
  subject: string | undefined,
  _user: Identity,
  entry: Permission | undefined,
) {
  return !!subject && (!entry || entry.admin || entry.allowed);
}

export function bucketCreationAllowed(
  subject: string | undefined,
  user: Identity,
  entry: Permission | undefined,
) {
  if (!accessAllowed(subject, user, entry)) return false;
  if (entry?.admin) return true;
  return (
    entry?.can_create ??
    (user.emailVerified === true && /^[^@\s]+@hackclub\.com$/i.test(user.email))
  );
}
