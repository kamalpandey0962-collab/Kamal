# Achat Lite v1.02.01 — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: Emails and phone numbers are stored strictly in `/usersPrivate/{uid}` and readable only by `uid` or verified admin. `/usersPublic/{uid}` never contains email or phone.
2. **Identity Integrity**: Every user-authored record (`room.ownerId`, `message.senderId`, `giftEvent.senderId`, `officialApplication.userId`, `report.userId`) must match `request.auth.uid` on creation and remain immutable.
3. **Zero Privilege Escalation**: Regular users cannot create `/admins/{uid}`, cannot set `isOfficial: true`, cannot set `vipTier > 0` on profile creation, and cannot approve their own official applications or resolve reports.
4. **No Kick-Out / No Mute**: Neither the schema nor rules include any `kickedUsers`, `bannedUsers`, `mutedUsers`, or `isMuted` fields. Users cannot remove or silence other participants.
5. **Bounded Sizes & Server Timestamps**: Every string has strict length bounds, `adminUids` is bounded to `<= 10`, document IDs match `^[a-zA-Z0-9_\\-]+$`, and `createdAt`/`updatedAt` strictly equal `request.time`.
6. **Terminal State Locking**: Once an `officialApplication` is `approved` or `rejected`, or a `report` is `resolved`, only an admin can modify it.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Escalation**: Create `/admins/attackerUid` as non-admin -> `PERMISSION_DENIED`.
2. **Official Badge Spoofing**: Create `/usersPublic/attackerUid` with `isOfficial: true` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Update `/usersPublic/attackerUid` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
4. **PII Snooping**: Read `/usersPrivate/victimUid` as `attackerUid` -> `PERMISSION_DENIED`.
5. **Fake Message Sender**: Create `/rooms/r1/messages/m1` with `senderId: "victimUid"` -> `PERMISSION_DENIED`.
6. **Unbounded Admin List**: Update `/rooms/r1` with `adminUids` array of 20 UIDs -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Create `/rooms/` with 500-char ID -> `PERMISSION_DENIED`.
8. **Self-Approve Official App**: Update `/officialApplications/a1` setting `status: "approved"` as applicant -> `PERMISSION_DENIED`.
9. **Room Background Hijack**: Update `/rooms/r1` `theme` as a non-owner, non-admin guest -> `PERMISSION_DENIED`.
10. **Negative Coin Fraud**: Update `/usersPublic/u1` with `coins: -500` -> `PERMISSION_DENIED`.
11. **Value Poisoning**: Update `/gifts/g1` `coins` to a string `"free"` -> `PERMISSION_DENIED`.
12. **Client Timestamp Tampering**: Create `/rooms/r1/messages/m2` with backdated `createdAt` -> `PERMISSION_DENIED`.
