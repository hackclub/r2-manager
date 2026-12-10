"use client";

import { useActionState, useState } from "react";
import { Button } from "@cloudflare/kumo/components/button";
import { Input } from "@cloudflare/kumo/components/input";
import { Select } from "@cloudflare/kumo/components/select";
import { bucketRoles, type BucketRole } from "@/lib/bucket-policy";
import { addBucketMember } from "./bucket-membership-actions";

export function BucketMemberForm({ bucket }: { bucket: string }) {
  const [role, setRole] = useState<BucketRole>("viewer");
  const [message, action, pending] = useActionState(addBucketMember, null);
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="bucket" value={bucket} />
      <input type="hidden" name="role" value={role} />
      <div className="flex flex-wrap items-end gap-3">
        <label htmlFor="bucket-member-subject" className="space-y-2 text-sm">
          <span className="block">Hack Club Auth ID</span>
          <Input
            id="bucket-member-subject"
            name="subject"
            required
            maxLength={200}
            autoComplete="off"
            disabled={pending}
          />
        </label>
        <div className="space-y-2 text-sm">
          <span id="bucket-member-role-label" className="block">
            Role
          </span>
          <Select
            aria-labelledby="bucket-member-role-label"
            value={role}
            onValueChange={(value) => setRole((value as BucketRole) || "viewer")}
            items={bucketRoles}
            disabled={pending}
          />
        </div>
        <Button type="submit" loading={pending} disabled={pending}>
          Add collaborator
        </Button>
      </div>
      <p className="text-sm text-kumo-subtle">
        Viewers can browse and download. Editors can also change objects. Managers can also change
        settings and add collaborators.
      </p>
      {message && (
        <output className="block text-sm" aria-live="polite">
          {message}
        </output>
      )}
    </form>
  );
}
