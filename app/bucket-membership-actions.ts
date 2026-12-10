"use server";

import { revalidatePath } from "next/cache";
import { isBucketRole } from "@/lib/bucket-policy";
import { bucketAccess, withBucket } from "@/lib/objects";

export async function addBucketMember(_: string | null, form: FormData): Promise<string | null> {
  const bucket = form.get("bucket"),
    rawSubject = form.get("subject"),
    role = form.get("role");
  if (typeof bucket !== "string" || !bucket || bucket.length > 63) return "Choose a valid bucket.";
  if (!(await bucketAccess(bucket, "manager"))) return "Bucket not found.";
  if (typeof rawSubject !== "string" || !rawSubject.trim() || rawSubject.length > 200)
    return "Enter a valid Hack Club Auth ID.";
  if (!isBucketRole(role)) return "Choose Viewer, Editor, or Manager.";

  try {
    return await withBucket(bucket, async (c) => {
      const { rows } = await c.query<{ id: string }>(
        'SELECT DISTINCT u.id FROM "user" u JOIN account a ON a."userId"=u.id WHERE a."providerId"=$1 AND a."accountId"=$2',
        ["hackclub", rawSubject.trim()],
      );
      if (rows.length !== 1) return "This person must sign in with Hack Club Auth once first.";
      const added = await c.query(
        "INSERT INTO bucket_members(bucket_name,user_id,role) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING user_id",
        [bucket, rows[0].id, role],
      );
      if (!added.rowCount) return "This person already has access. Their role was not changed.";
      revalidatePath("/", "layout");
      return "Collaborator added.";
    });
  } catch {
    return "Unable to add this collaborator. Refresh and try again.";
  }
}
