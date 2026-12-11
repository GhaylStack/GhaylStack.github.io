---
title: "Sessions and two-factor authentication"
description: "Enroll TOTP, inspect active sessions and understand what session revocation actually enforces."
section: "security"
order: 30
---

## Enroll an authenticator in two steps

Identity exposes authenticated TOTP enrollment endpoints beneath `/api/v1/identity`. `POST /2fa/enroll` creates or rotates the user's shared secret and returns enrollment information including an `otpauth://` URI. Display it only in the account's enrollment flow.

Enrollment does not enable two-factor authentication by itself. `POST /2fa/verify` verifies the six-digit authenticator code and enables it on success. After activation, the token-issue contract accepts the required code in `twoFactorCode`. The module also exposes a disable operation; follow its existing command and validator rather than removing the setting directly from the database.

Test the full sequence: request enrollment, scan or enter the secret, confirm a current code, sign out, and sign back in with the second factor. A rendered QR code alone is not a successful enrollment test.

## Understand the recorded session

Identity creates a session when issuing a new ordinary token. The self-service list shows active sessions ordered by recent activity.

The service checks the tenant before querying. A self-service request cannot list another user's sessions by substituting an identifier. Separate administrator endpoints support user or tenant-wide inspection and carry their own permissions.

## Use the existing session routes

| Route beneath `/api/v1/identity` | Purpose |
| --- | --- |
| `GET /sessions/me` | List the caller's active sessions |
| `DELETE /sessions/{sessionId}` | Revoke a session owned by the caller |

These routes require the corresponding `IdentityPermissions.Sessions` permissions. Revocation can return 204 when successful or 404 when the target is not found by that operation. Administrative revocation is a separate API path; it must not be substituted for a self-service request merely because the UI already knows a user ID.

The tenant-wide query limits page size: values outside 1–200 fall back to 50. Use pagination and the server's total count rather than expecting one call to return every session.

## Session revocation and existing connections

Signing out of a web portal clears that browser’s local session and tells matching tabs to sign out. To invalidate a device on the server, explicitly revoke its session. Mobile logout requests revocation while online. “Sign out everywhere else” keeps the identified current session. If an older server or token cannot identify it, sign in again on the upgraded server. The API still treats a revoke-all request without an exception as all sessions.

New ordinary access tokens carry a signed session identifier. Each new bearer authentication resolves the home tenant and checks the session row, owner, expiration and revocation in the identity database. This adds tenant lookup and an indexed read per authentication. A failed lookup denies access. Rotation keeps the identifier and atomically replaces the refresh credential. The existing per-user refresh slot still means another login can supersede renewal on an earlier device. Returning from impersonation creates a session in the actor’s home tenant. Impersonation itself still uses the separate grant.

Previously issued unbound access tokens remain usable until their own expiry plus validation skew (two minutes by default). A valid older refresh credential gains a binding on successful rotation. Keep refresh credentials opaque. New values have an authenticated version prefix so that a missing modern session fails closed. Upgrade all API replicas before counting down this window from the last old issuer, allowing for the longest configured lifetime. Rolling back to older validators restores the old behavior. For an immediate cutover, plan an explicit credential invalidation and reauthentication window. Signing out locally alone cannot invalidate copies.

Revocation affects subsequent authenticated requests and client calls on the application hub. An already running request can finish. The application hub closes a connection at authentication expiry, subject to the server check interval. An idle subscriber can still receive data between revocation and disconnect. Existing event streams can continue until disconnected. For urgent containment close those connections across replicas and verify fresh authentication. A browser can still display cached content until its next authentication check.

## Verify across two clients

Sign in twice in separate browser profiles, identify the two sessions, revoke one and attempt refresh from that profile. Confirm the other intended session continues according to the operation selected. Repeat with a user lacking session-revocation permission and with another tenant's session identifier.

Check TOTP with a wrong code and a correct current code, and confirm enrollment is not activated before verification. Use synthetic accounts and avoid recording shared secrets or token values in test reports. See [authentication](authentication.md) for token contracts and [identity](identity.md) for account administration.

## Implementation references

- [Enrollment endpoint](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Features/v1/TwoFactor/Enroll/EnrollTwoFactorEndpoint.cs)
- [Enrollment verification](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Features/v1/TwoFactor/VerifyEnroll/VerifyEnrollTwoFactorEndpoint.cs)
- [Session service](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Services/SessionService.cs)
- [Current sessions endpoint](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Features/v1/Sessions/GetMySessions/GetMySessionsEndpoint.cs)
- [Refresh session validation](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Features/v1/Tokens/RefreshToken/RefreshTokenCommandHandler.cs)
- [JWT validation behavior](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Modules/Identity/Modules.Identity/Authorization/Jwt/ConfigureJwtBearerOptions.cs)
