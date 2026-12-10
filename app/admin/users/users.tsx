"use client";

import { useState } from "react";
import { AccessForm, CreationForm, PromoteButton } from "../forms";
import { EmptyState, ListControls, Status } from "../list-controls";

type User = {
  subject: string;
  name: string;
  email: string | null;
  admin: boolean;
  allowed: boolean;
  canCreate: boolean;
  bucketCount: number;
};

export function Users({ users }: { users: User[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const search = query.trim().toLowerCase();
  const visible = users.filter(
    (u) =>
      (filter === "all" ||
        (filter === "admins"
          ? u.admin
          : filter === "creators"
            ? u.canCreate
            : filter === "collaborators"
              ? u.allowed && !u.admin && !u.canCreate && u.bucketCount > 0
              : !u.allowed)) &&
      [u.name, u.email, u.subject].some((v) => v?.toLowerCase().includes(search)),
  );
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">
          Users <span className="ml-1 text-sm font-normal text-kumo-subtle">{users.length}</span>
        </h2>
        <p className="mt-1 text-sm text-kumo-subtle">
          Manage account blocks, bucket creation permissions, and administrators.
        </p>
      </div>
      <section
        aria-labelledby="unblock-account"
        className="rounded-xl border border-kumo-line bg-kumo-elevated p-5"
      >
        <h3 id="unblock-account" className="text-sm font-semibold">
          Unblock an account
        </h3>
        <p className="mt-1 mb-4 text-sm text-kumo-subtle">
          Anyone can sign in. Use this only to restore a blocked account, including someone who has
          not signed in yet. Bucket membership and creation permissions stay unchanged.
        </p>
        <AccessForm />
      </section>
      <ListControls
        query={query}
        onQueryChange={setQuery}
        placeholder="Search name, email, or Auth ID"
        filter={filter}
        onFilterChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "creators", label: "Bucket creators" },
          { value: "collaborators", label: "Collaborators" },
          { value: "blocked", label: "Blocked" },
          { value: "admins", label: "Admins" },
        ]}
      />
      <section aria-label="Users" className="overflow-hidden rounded-xl border border-kumo-line">
        <output className="block border-b border-kumo-line bg-kumo-tint px-5 py-3 text-xs text-kumo-subtle">
          Showing {visible.length} of {users.length} users
        </output>
        <ul className="divide-y divide-kumo-line">
          {visible.map((u) => (
            <li
              key={u.subject}
              className="flex flex-col justify-between gap-4 p-5 xl:flex-row xl:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="break-words text-sm font-medium">{u.name}</p>
                  {!u.allowed ? (
                    <Status>Blocked</Status>
                  ) : u.admin ? (
                    <Status active>Administrator</Status>
                  ) : u.canCreate ? (
                    <Status active>Bucket creator</Status>
                  ) : u.bucketCount > 0 ? (
                    <Status>Bucket collaborator</Status>
                  ) : (
                    <span className="text-xs text-kumo-subtle">No bucket access</span>
                  )}
                </div>
                {u.email && <p className="mt-1 break-all text-sm text-kumo-subtle">{u.email}</p>}
                <p className="mt-1 text-xs text-kumo-subtle">
                  {u.admin
                    ? "All buckets"
                    : `${u.bucketCount} assigned ${u.bucketCount === 1 ? "bucket" : "buckets"}`}
                  {!u.allowed && " · Account blocked"}
                </p>
                <p className="mt-1 break-all text-xs text-kumo-subtle">
                  Auth ID: <span className="font-mono">{u.subject}</span>
                </p>
              </div>
              {!u.admin && (
                <div className="flex min-w-0 flex-wrap items-center gap-2 xl:max-w-[60%] xl:justify-end">
                  <AccessForm subject={u.subject} allowed={u.allowed} />
                  {u.allowed && <CreationForm subject={u.subject} canCreate={u.canCreate} />}
                  <PromoteButton
                    subject={u.subject}
                    name={u.name === "Not signed in yet" ? u.subject : u.name}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
        {!visible.length && (
          <EmptyState
            title={users.length ? "No matching users" : "No users yet"}
            description={
              users.length
                ? "Try a different search or status filter."
                : "Users appear after signing in with Hack Club Auth."
            }
          />
        )}
      </section>
      <p className="text-xs text-kumo-subtle">
        Verified @hackclub.com accounts can create buckets automatically unless overridden. Other
        accounts need explicit creation permission. Bucket membership never grants creation rights.
        Blocking an account also disables the user’s API keys.
      </p>
    </div>
  );
}
