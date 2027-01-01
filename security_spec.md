# Security Specification — Space Science Club Attendance Tracker

## 1. Data Invariants
1. Public club visitors may read non-PII `attendanceSessions` to view the GitHub-style attendance heatmap across the 81 club roll numbers (`1..81`). No emails, phone numbers, or addresses are ever stored inside `attendanceSessions`.
2. Only verified Google-authenticated club administrators (`amn.mkx@gmail.com` with `email_verified == true`, or UIDs explicitly listed in `/admins/{uid}` with `email_verified == true`) may create, update, or delete `attendanceSessions` documents or manage `/admins/{uid}`.
3. Document IDs (`sessionId`, `adminUid`) must satisfy `^[a-zA-Z0-9_\-]+$` and `.size() <= 128`.
4. Arrays (`presentIds`, `lateIds`, `excusedIds`) are strictly bounded (`<= 100` items), and when non-empty have element-type checked (`list[0] is int`).
5. Temporal integrity: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on create and update.
6. Self-escalation prevention: No signed-in non-admin can write `/admins/{request.auth.uid}` or set `updatedBy` to another UID.

## 2. Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated write to `/attendanceSessions/2026-10-15`.
2. Authenticated non-admin write to `/attendanceSessions/2026-10-15`.
3. Unverified email claim spoofing (`email == 'amn.mkx@gmail.com'`, `email_verified == false`) attempting session write.
4. Self-privilege escalation: authenticated user creating `/admins/{theirUid}` with `{ role: 'admin' }`.
5. Shadow field injection: admin payload including unexpected `isMasterOverride: true` (blocked by `hasOnly`).
6. Type poisoning: `presentIds: ["bad"]` instead of integer roll IDs.
7. Oversized list poisoning: `presentIds` with 101+ items.
8. Document ID poisoning: `sessionId` longer than 128 chars or containing slashes/spaces.
9. Client timestamp forgery: `updatedAt` set to a manual client Date instead of `request.time`.
10. Immutable `createdAt` tamper on update (`incoming().createdAt != existing().createdAt`).
11. Unauthenticated or non-admin read of `/admins/{otherUid}`.
12. `title` or `topic` oversized string (> maxLength 100 / 160) on write.
