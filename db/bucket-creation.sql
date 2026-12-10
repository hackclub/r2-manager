-- Run before deploying separate bucket creation permissions. Safe to rerun.
-- Existing dashboard approvals do not grant creation rights. Verified HQ users
-- retain the automatic default; admins can explicitly grant or deny others.
ALTER TABLE app_access ADD COLUMN IF NOT EXISTS can_create boolean;
