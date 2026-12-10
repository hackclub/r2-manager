import { PageSkeleton } from "@/app/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAccess } from "@/lib/access";
import { accessAllowed, bucketCreationAllowed } from "@/lib/access-policy";
import { db } from "@/lib/db";
import { Users } from "./users";

async function Content() {
  if (!(await getAccess())?.admin) notFound();
  const [users, entries] = await Promise.all([
    db.query<{
      id: string;
      name: string;
      email: string;
      emailVerified: boolean;
      subject: string;
      bucketCount: number;
    }>(
      `SELECT u.id,u.name,u.email,u."emailVerified",a."accountId" AS subject,
         (SELECT count(*)::int FROM bucket_members m
          JOIN managed_buckets b ON b.name=m.bucket_name
          WHERE m.user_id=u.id AND b.status='active') AS "bucketCount"
       FROM "user" u JOIN account a ON a."userId"=u.id AND a."providerId"=$1
       ORDER BY u.name`,
      ["hackclub"],
    ),
    db.query<{ subject: string; allowed: boolean; admin: boolean; can_create: boolean | null }>(
      "SELECT * FROM app_access ORDER BY subject",
    ),
  ]);
  const identities = new Map(users.rows.map((u) => [u.subject, u]));
  const permissions = new Map(entries.rows.map((e) => [e.subject, e]));
  const subjects = new Set([...identities.keys(), ...permissions.keys()].filter(Boolean));
  return (
    <Users
      users={Array.from(subjects, (subject) => {
        const user = identities.get(subject);
        const entry = permissions.get(subject);
        return {
          subject,
          name: user?.name ?? "Not signed in yet",
          email: user?.email ?? null,
          admin: Boolean(entry?.admin),
          bucketCount: user?.bucketCount ?? 0,
          canCreate: user
            ? bucketCreationAllowed(subject, user, entry)
            : Boolean(entry?.admin || (entry?.allowed && entry?.can_create)),
          allowed: user
            ? accessAllowed(subject, user, entry)
            : Boolean(entry?.allowed || entry?.admin),
        };
      }).sort((a, b) => a.name.localeCompare(b.name) || a.subject.localeCompare(b.subject))}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton page="users" />}>
      <Content />
    </Suspense>
  );
}
