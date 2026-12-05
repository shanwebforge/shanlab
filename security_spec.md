# ShanLab Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin Authority**: Only the verified bootstrapped admin (`shandesignerbd@gmail.com` with `email_verified == true`) or explicitly registered admins in `/admins/{uid}` may create, update, or delete `/projects` and `/studio_profile` documents, or list/update/delete all `/inquiries`.
2. **Public vs Private Visibility**: Visitors may `get` or `list` `/projects` ONLY when `resource.data.visibility == 'public'`. Private drafts (`visibility == 'private'`) are readable solely by `isAdmin()`.
3. **Studio Profile Integrity**: Visitors may read `/studio_profile/{profileId}` only when `resource.data.isPublic == true`. Writes require `isAdmin()`.
4. **Inquiry PII Isolation**: Inquiries contain `senderEmail`. Visitors can only create inquiries while signed in with a verified email (`senderUid == request.auth.uid`, `status == 'new'`), and can only read their own sent inquiries (`resource.data.senderUid == request.auth.uid`) unless `isAdmin()`.
5. **Immutable Audit Fields & Server Timestamps**: `ownerId`, `senderUid`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must match `request.time`.
6. **Strict Schema & Size Bounds**: Every document enforces exact keys (`hasAll` + `hasOnly`), bounded string `.size()`, valid IDs (`^[a-zA-Z0-9_\-]+$`), and bounded arrays (`tools.size() <= 8`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: "shandesignerbd@gmail.com"` and `email_verified: false` attempts to create `/projects/proj-1`.
2. **Non-Admin Project Create**: Standard signed-in user attempts to create `/projects/proj-2` with `ownerId: request.auth.uid`.
3. **Shadow Field Injection on Project**: Admin attempts to create `/projects/proj-3` with an extra undeclared field `isAdminOverride: true`.
4. **ID Poisoning on Project**: Admin attempts to create `/projects/invalid$id!with.bad#chars` or a 200-char ID.
5. **OwnerId Spoofing on Project**: Admin attempts to create `/projects/proj-4` with `ownerId: "another-uid"`.
6. **Client Timestamp Tampering**: Admin creates `/projects/proj-5` with `createdAt` set to a past date instead of `request.time`.
7. **Unbounded Tools Array**: Admin creates `/projects/proj-6` with 9 items in `tools` (exceeding max 8) or non-string `tools[0] = 123`.
8. **Private Draft Scrape**: Unauthenticated visitor queries `/projects` with `where('visibility', '==', 'private')` or no `visibility` filter.
9. **Inquiry PII Leak**: Signed-in user A tries to `get` or `list` `/inquiries` belonging to user B.
10. **Inquiry Status Escalation on Create**: Signed-in user submits `/inquiries/inq-1` with `status: "reviewed"` instead of `"new"`.
11. **Inquiry Terminal State Mutation**: Non-admin user attempts to update an archived inquiry or alter `senderUid` / `createdAt`.
12. **Admin Privilege Escalation**: Signed-in user attempts to write their own UID into `/admins/{uid}`.
