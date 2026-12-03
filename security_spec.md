# Neural Track Firestore Security Specification

## 1. Data Invariants
1. **Owner-Isolated Identity**: A `/users/{userId}` document can only be read, created, or updated by the verified Google-authenticated user whose `request.auth.uid == userId` and `data.uid == request.auth.uid`.
2. **Master Gate Sync**: A `/users/{userId}/workspaces/{workspaceId}` document cannot exist without a verified parent `/users/{userId}` document belonging to `request.auth.uid`, and `ownerId` is immutable after creation.
3. **Server-Authoritative Timestamps**: Both `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
4. **No Collection Scraping**: `allow list` is disabled (`false`) across `/users` and `/users/{userId}/workspaces` because the client exclusively reads deterministic document IDs (`users/{uid}` and `users/{uid}/workspaces/primary`).
5. **Strict Key & Bounds Validation**: Shadow fields, oversized strings, negative streak counters, and oversized arrays (> cap) are rejected on every `create` and `update`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Identity Spoofing on User Create**: Write `/users/victimUid` with `uid: "attackerUid"` while signed in as `attackerUid` -> `PERMISSION_DENIED`.
2. **Unverified Email Bypass**: Write `/users/{uid}` with `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
3. **PII Read Leak**: Read `/users/otherUid` as a different signed-in user -> `PERMISSION_DENIED`.
4. **List Scraping**: Query `collection(db, 'users')` or `collection(db, 'users', uid, 'workspaces')` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Create/update workspace with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Document ID Poisoning**: Write workspace with 1,500-character `workspaceId` or special chars `../admin` -> `PERMISSION_DENIED`.
7. **Orphan Workspace Write**: Create `/users/{uid}/workspaces/primary` without parent `/users/{uid}` existing -> `PERMISSION_DENIED`.
8. **Immutable Ownership Tampering**: Update `ownerId` on an existing workspace -> `PERMISSION_DENIED`.
9. **Timestamp Forgery**: Create or update workspace with client-supplied past `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
10. **Array Element Type Poisoning**: Write `priorityTasks: ["malicious-string"]` instead of map objects -> `PERMISSION_DENIED`.
11. **Denial of Wallet Size Exhaustion**: Write `displayName` of 5,000 chars or `workHistory` with 500 items -> `PERMISSION_DENIED`.
12. **Out-of-Range Route / Counter Manipulation**: Write `activeRoute: "admin"` or `smokeFreeDays: -99` -> `PERMISSION_DENIED`.
