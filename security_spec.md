# Security Specification — Space Science Club Attendance & Announcements

## 1. Data Invariants
1. Public club visitors may read non-PII `attendanceSessions` to view the GitHub-style attendance heatmap across the 81 club roll numbers (`1..81`). No emails, phone numbers, or addresses are ever stored inside `attendanceSessions`.
2. Public club visitors may read published `announcements` (`published == true`) created by authorized club leaders.
3. Only verified Google-authenticated club administrators (`amn.mkx@gmail.com` with `email_verified == true`, or UIDs explicitly listed in `/admins/{uid}` with `email_verified == true`) may create, update, pin, or delete `attendanceSessions` and `announcements`, or manage `/admins/{uid}`.
4. Document IDs (`sessionId`, `adminUid`, `announcementId`) must satisfy `^[a-zA-Z0-9_\-]+$` and `.size() <= 128`.
5. Arrays (`presentIds`, `lateIds`, `excusedIds`) are strictly bounded (`<= 100` items), and when non-empty have element-type checked (`list[0] is int`).
6. Announcement fields are strictly allowlisted and bounded: `title` (`3..120`), `body` (`5..1500`), `category` (`['General', 'Meeting', 'Observation', 'Competition', 'Reminder']`), `pinned` (`bool`), `published` (`bool`, must be `true` on public listing), `authorName` (`2..80`), `authorRole` (`['Club Head', 'Authorized Advisor', 'President', 'Vice President', 'Secretary', 'Officer']`), `authorUid == request.auth.uid`.
7. Temporal integrity: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on create and update.
8. Self-escalation prevention: No signed-in non-admin can write `/admins/{request.auth.uid}` or set `updatedBy` / `authorUid` to another UID.

## 2. Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated write to `/attendanceSessions/2026-10-15` or `/announcements/ann-1`.
2. Authenticated non-admin write to `/attendanceSessions/2026-10-15` or `/announcements/ann-1`.
3. Unverified email claim spoofing (`email == 'amn.mkx@gmail.com'`, `email_verified == false`) attempting session or announcement write.
4. Self-privilege escalation: authenticated user creating `/admins/{theirUid}` with `{ role: 'admin' }`.
5. Shadow field injection: admin payload including unexpected `isMasterOverride: true` or `htmlMarkup: "<script>"` (blocked by `hasOnly`).
6. Type poisoning: `presentIds: ["bad"]` instead of integer roll IDs, or `pinned: "yes"` instead of boolean.
7. Oversized list or string poisoning: `presentIds` with 101+ items, `title` > 120 chars, or `body` > 1500 chars.
8. Document ID poisoning: `sessionId` or `announcementId` longer than 128 chars or containing slashes/spaces.
9. Client timestamp forgery: `updatedAt` set to a manual client Date instead of `request.time`.
10. Immutable `createdAt` tamper on update (`incoming().createdAt != existing().createdAt`).
11. `authorUid` spoofing on announcement create/update (`authorUid != request.auth.uid`) or non-admin attempting `list` on `/announcements` without filtering `published == true`.
12. Unauthenticated or non-admin read of `/admins/{otherUid}` or `category`/`authorRole` outside allowed enums.

