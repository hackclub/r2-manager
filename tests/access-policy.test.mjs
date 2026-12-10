import { expect, test } from "bun:test";
import { accessAllowed, bucketCreationAllowed } from "../lib/access-policy";

const external = { email: "person@example.com", emailVerified: true };
const hq = { email: "person@hackclub.com", emailVerified: true };

test("any Hack Club identity can sign in without creation rights", () => {
  expect(accessAllowed("external", external, undefined)).toBe(true);
  expect(bucketCreationAllowed("external", external, undefined)).toBe(false);
  // Legacy dashboard approvals must not silently preserve bucket creation.
  const legacy = { allowed: true, admin: false };
  expect(accessAllowed("external", external, legacy)).toBe(true);
  expect(bucketCreationAllowed("external", external, legacy)).toBe(false);
});

test("verified HQ and administrators can create buckets", () => {
  expect(bucketCreationAllowed("hq", hq, undefined)).toBe(true);
  expect(bucketCreationAllowed("hq", { ...hq, emailVerified: false }, undefined)).toBe(false);
  expect(bucketCreationAllowed("external", external, { allowed: true, admin: true })).toBe(true);
});

test("creation grants and overrides are independent of account access", () => {
  expect(
    bucketCreationAllowed("external", external, { allowed: true, admin: false, can_create: true }),
  ).toBe(true);
  const denied = { allowed: true, admin: false, can_create: false };
  expect(accessAllowed("hq", hq, denied)).toBe(true);
  expect(bucketCreationAllowed("hq", hq, denied)).toBe(false);
  const blocked = { allowed: false, admin: false, can_create: true };
  expect(accessAllowed("hq", hq, blocked)).toBe(false);
  expect(bucketCreationAllowed("hq", hq, blocked)).toBe(false);
});

test("a Hack Club identity is required even with explicit permissions", () => {
  const admin = { allowed: true, admin: true, can_create: true };
  expect(accessAllowed(undefined, hq, admin)).toBe(false);
  expect(bucketCreationAllowed(undefined, hq, admin)).toBe(false);
});
