"use client";
import { useActionState, useState, useTransition } from "react";
import { Input } from "@cloudflare/kumo/components/input";
import { Button } from "@cloudflare/kumo/components/button";
import { Select } from "@cloudflare/kumo/components/select";
import { ConfirmDialog, attempt } from "../confirm-dialog";
import {
  allowUser,
  setBucketCreation,
  assignBucket,
  promoteUser,
  removeBucketAccess,
  changeBucketRole,
} from "./actions";

import { bucketRoles, type BucketRole } from "@/lib/bucket-policy";

export function PromoteButton({ subject, name }: { subject: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        Make administrator
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={() =>
          start(async () => {
            const e = await attempt(() => promoteUser(subject), "Could not promote this user.");
            setError(e);
            if (!e) setOpen(false);
          })
        }
        title="Make administrator?"
        description={
          <>
            <strong>{name}</strong> will be able to manage access, assign buckets, and promote other
            administrators. Administrator access cannot be revoked from this page.
          </>
        }
        confirmLabel="Make administrator"
        pending={pending}
        error={error}
      />
    </>
  );
}

export function AccessForm({ subject, allowed }: { subject?: string; allowed?: boolean }) {
  const [message, action, pending] = useActionState(allowUser, null);
  return (
    <form action={action} className="flex min-w-0 flex-wrap items-center gap-2">
      {subject ? (
        <input type="hidden" name="subject" value={subject} />
      ) : (
        <Input
          name="subject"
          maxLength={200}
          className="w-full sm:w-72"
          aria-label="Hack Club Auth ID"
          placeholder="Hack Club Auth ID"
          required
        />
      )}
      <input type="hidden" name="allowed" value={allowed ? "false" : "true"} />
      <Button type="submit" variant={subject ? "secondary" : "primary"} loading={pending}>
        {allowed ? "Block account" : "Unblock account"}
      </Button>
      {message && <output className="text-sm text-kumo-subtle">{message}</output>}
    </form>
  );
}
export function CreationForm({ subject, canCreate }: { subject: string; canCreate: boolean }) {
  const [message, action, pending] = useActionState(setBucketCreation, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="canCreate" value={String(!canCreate)} />
      <Button type="submit" variant="secondary" loading={pending}>
        {canCreate ? "Disable bucket creation" : "Allow bucket creation"}
      </Button>
      {message && <output className="text-sm text-kumo-subtle">{message}</output>}
    </form>
  );
}

export function AssignmentForm({
  bucket,
  users,
}: {
  bucket: string;
  users: { id: string; name: string; email: string }[];
}) {
  const [owner, setOwner] = useState<string | null>(null);
  const [role, setRole] = useState<BucketRole>("viewer");
  const [message, action, pending] = useActionState(assignBucket, null);
  return (
    <form action={action} className="flex min-w-0 flex-wrap items-center gap-2">
      <input type="hidden" name="bucket" value={bucket} />
      <input type="hidden" name="owner" value={owner ?? ""} />
      <input type="hidden" name="role" value={role} />
      <Select
        aria-label={`New person's role for ${bucket}`}
        value={role}
        onValueChange={(v) => setRole((v as BucketRole) || "viewer")}
        items={bucketRoles}
      />
      <Select
        aria-label={`Add person to ${bucket}`}
        placeholder="Select a registered user"
        value={owner}
        onValueChange={setOwner}
        items={Object.fromEntries(users.map((u) => [u.id, `${u.name} (${u.email})`]))}
      />
      <Button type="submit" variant="secondary" disabled={!owner} loading={pending}>
        Add person
      </Button>
      {message && <output className="text-sm text-kumo-subtle">{message}</output>}
    </form>
  );
}

export function RemoveMemberButton({
  bucket,
  user,
}: {
  bucket: string;
  user: { id: string; name: string };
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        Remove
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Remove bucket access?"
        description={
          <>
            <strong>{user.name}</strong> will lose access to <strong>{bucket}</strong>. Their API
            keys that include this bucket will be revoked, including access to other buckets on
            those keys. Administrators retain access through their administrator role.
          </>
        }
        confirmLabel="Remove access"
        pending={pending}
        error={error}
        onConfirm={() =>
          start(async () => {
            const e = await attempt(
              () => removeBucketAccess(bucket, user.id),
              "Could not remove access.",
            );
            setError(e);
            if (!e) setOpen(false);
          })
        }
      />
    </>
  );
}

export function MemberRoleForm({
  bucket,
  user,
}: {
  bucket: string;
  user: { id: string; name: string; role: BucketRole };
}) {
  const [role, setRole] = useState<BucketRole>(user.role);
  const [message, action, pending] = useActionState(changeBucketRole, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="bucket" value={bucket} />
      <input type="hidden" name="user" value={user.id} />
      <input type="hidden" name="role" value={role} />
      <Select
        aria-label={`Role for ${user.name} on ${bucket}`}
        value={role}
        onValueChange={(v) => setRole((v as BucketRole) || user.role)}
        items={bucketRoles}
      />
      {role !== user.role && (
        <>
          <Button type="submit" size="sm" variant="secondary" loading={pending}>
            Save role
          </Button>
          {role === "viewer" && (
            <span className="text-xs text-kumo-subtle">
              Read/write keys including this bucket will be revoked.
            </span>
          )}
        </>
      )}
      {message && <output className="text-xs text-kumo-subtle">{message}</output>}
    </form>
  );
}
