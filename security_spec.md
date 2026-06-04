# Security Specification & Threat Model

This document outlines the security rules and access control specifications for the GrammarFlow application, adhering to zero-trust principles.

## 1. Data Invariants
- An user's task must never be readable or writeable by another user.
- The `userId` field in the user's task must exactly match the authenticated `request.auth.uid`.
- Document IDs must match the alphanumeric standard format (`isValidId(id)`).
- Timestamps must be system validated where applicable.
- Keys on write must be strictly validated to prevent update gaps or ghost field injections.

## 2. Threat Model: The "Dirty Dozen" Payloads
The following payloads represents malicious attempts to circumvent authorization or inject incorrect data, and are denied strictly by `firestore.rules`:

1. **Anonymous Read Attempt**: An unauthenticated requests attempting to read `users/attacker_uid/tasks/task1`.
2. **Cross-User Hijacking (Read)**: User `A` trying to read `users/B/tasks/task1`.
3. **Cross-User Hijacking (Write)**: User `A` trying to write a task under `users/B/tasks/task1`.
4. **Identity Spoofing**: User `A` writing to `users/A/tasks/task1` but setting `userId` in the document body to `B`.
5. **Ghost Field Injection**: User trying to write to `users/A/tasks/task1` with an unlisted field `isAdmin: true`.
6. **Path Poisoning**: Attacker using a 10KB junk string as the `taskId` or `userId`.
7. **Negative Boundaries**: User writing correctionsCount of `-10` or extreme oversized content.
8. **Invalid Status transition**: Attempting to skip statuses or write unsupported status values.
9. **Tampering with Immutable fields**: Modifying `userId` or `id` during update.
10. **Client Timestamp Spoofing**: Providing a stale or future `lastModified` date in the payload instead of `request.time`.
11. **Malicious Role Escalation**: User writing or updating preferences to get higher credentials.
12. **Blanket Collection Scraping**: Querying the full parent collection of `users` directly.

## 3. Threat Mitigation Summary
All of these vectors are addressed by verifying:
1. `request.auth != null`
2. `userId == request.auth.uid`
3. Proper helper validation on write and update actions.
