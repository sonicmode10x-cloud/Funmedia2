# Security Specification — Zupee Nepal Influencer Tracking CRM (Public Workspace Mode)

## 1. Data Invariants

1. **Public Password-Free Campaign Access**: Per explicit user instruction ("put the crm in the homepage and make it public with no access passwords"), `/zupeeInfluencers/{influencerId}` is publicly accessible for campaign `FM-ZUPEE-INF-2026` without login or passcode gates. No PII (phone numbers, emails, bank accounts, home addresses) is stored in this collection.
2. **Campaign-Scoped Reads & Queries**: Both `get` and `list` enforce `campaignCode == 'FM-ZUPEE-INF-2026'`.
3. **Immutable Audit Fields**: `ownerId`, `campaignCode` (`FM-ZUPEE-INF-2026`), and `createdAt` can never be mutated after creation.
4. **Strict Server Timestamps**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Path & Payload Volumetric Guards**: Document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars); every string enforces exact `firebase-blueprint.json` `minLength`/`maxLength`; every enum (`tier`, `stage`, `paymentStatus`) is strictly allowlisted; numeric metrics and fees are bounded.
6. **Zero Shadow Fields**: `hasAll` + `hasOnly` on create, and explicit `affectedKeys().hasOnly(...)` action branches on update prevent ghost fields.
7. **Admin Registry Protection**: `/admins/{adminUid}` remains strictly non-writable from all clients, and default-deny catch-all (`match /{document=**}`) blocks all other paths.
