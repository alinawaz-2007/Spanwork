# Security Specification — Spanwork Civil Engineering Hub

## 1. Data Invariants
1. **PII Isolation**: User emails live exclusively under `/users/{userId}` and are readable/writable only by the owning user or verified admin. Public collections (`/threads`, `/diagrams`, `/threads/{threadId}/replies`, `/certificates`) never store `email`.
2. **Thread Integrity**: Every thread must belong to a verified signed-in user (`authorId == request.auth.uid`), reference a valid course code, start with `replyCount == 0` and `helpfulCount == 0`, and use server timestamp `request.time`.
3. **Diagram Isolation & Size Bounds**: Diagrams are stored in `/diagrams/{diagramId}` (never bloated inline in `threads`), bounded to `<= 180000` characters, and linked to an existing or batched parent thread owned by the same author.
4. **Certificate Integrity**: Certificates can only be minted with `scorePercent >= 80 && scorePercent <= 100`, `correctCount >= 8 && correctCount <= 10`, `totalQuestions == 10`, `status == 'verified'`, and valid `CE-YYYY-XXXX-XXXX` ID format. Certificates are immutable once issued (`allow update: if false`). Single-document `get` is public for verification by exact Credential ID; `list` is restricted to the owning user (`resource.data.userId == request.auth.uid`) so third parties cannot enumerate all certificates.
5. **Atomic Reply & Vote Counters**: Replying to or voting on a thread enforces parent existence (`exists`) and restricts thread counter updates strictly to `+1` / `-1` deltas on `replyCount` or `helpfulCount`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Identity Spoofing on Thread Create**: Authenticated user A submits `authorId: "user_B"`.
2. **Shadow Field Injection on Thread**: Authenticated user injects `"isVerified": true` or `"role": "admin"` into `/threads/{id}`.
3. **Resource Exhaustion via Oversized ID**: Creating `/threads/${"a".repeat(200)}` fails `isValidId()`.
4. **Sub-80% Certificate Minting**: Attempting to create `/certificates/CE-2026-AB12-CD34` with `scorePercent: 70` or `correctCount: 7`.
5. **Certificate Forgery / Tampering**: Attempting to update an existing verified certificate's `scorePercent` or `recipientName`.
6. **Certificate Enumeration Scraping**: Unauthenticated or third-party `list` query on `/certificates` without `where('userId', '==', uid)`.
7. **PII Leak Attempt**: User B calls `get` on `/users/user_A` to read User A's email.
8. **Backdated Timestamp Spoofing**: Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
9. **Vote Stuffing**: User A tries to create `/threads/{id}/votes/user_B` or increment `helpfulCount` by `+50`.
10. **Unverified Email Write**: User with `email_verified: false` tries to create a thread or reply.
11. **Oversized Diagram Payload**: Uploading a `dataUrl` exceeding 180,000 chars into `/diagrams/{id}`.
12. **Orphan Reply Injection**: Creating a reply under a non-existent `/threads/nonexistent_id/replies/r1`.
