<img width="614" height="768" alt="image" src="https://github.com/user-attachments/assets/3269c940-87ac-4192-8b91-046f0de7876f" />

## Access and bucket creation

Anyone with a Hack Club Auth account can sign in. Signing in does not grant access
to any bucket: access is scoped to bucket membership (Viewer, Editor, or Manager).
Bucket managers can add collaborators by Auth ID in bucket settings after the
collaborator has signed in once. Administrators retain workspace-wide access.

Bucket creation is separate. Verified `@hackclub.com` accounts and administrators
can create buckets by default. Administrators can grant or disable creation for
other accounts from **Admin → Users**. Existing dashboard approvals do not grant
creation rights. Blocking an account still denies all access and revokes its API keys.

Before deploying this change, apply `db/bucket-creation.sql` to the application
database (or use `db/schema.sql` for setup). The migration is safe to rerun;
`can_create = NULL` uses the verified HQ default, while `true` / `false` override it.
