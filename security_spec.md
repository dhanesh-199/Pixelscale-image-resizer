# Security Specification — PixelScale

## 1. Data Invariants
1. **Admin RBAC**: Only verified Google accounts matching the bootstrapped admin email (`rajeshkolhe628@gmail.com`) or listed in `/admins/{uid}` may access admin dashboards, edit content, view analytics, or read contact messages.
2. **PII Isolation**: `/contactMessages` contains names and emails. Public visitors may only `create` messages with `status: "new"`. Reading, listing, updating, or deleting messages is strictly admin-only.
3. **Public Content Gate**: Unauthenticated visitors may only `get` or `list` `/blogPosts` where `published == true` and `/faqs` where `visible == true`. Drafts and hidden FAQs remain admin-only.
4. **Immutable Creation Timestamps**: All `createdAt` values must equal `request.time` on creation and never change during update. All `updatedAt` values must equal `request.time` on write.
5. **No Shadow Fields or Oversized Strings**: Every collection enforces strict `hasAll`/`hasOnly` keys and explicit `.size()` bounds on every string.
6. **Zero Private Image Uploads**: Image processing executes entirely in the browser via HTML5 Canvas. User images are never transmitted to Firestore or backend storage.

## 2. The "Dirty Dozen" Attack Payloads
1. **Email Spoof Admin**: `auth = { email: "rajeshkolhe628@gmail.com", email_verified: false }` attempting `read /contactMessages`. Expected: `PERMISSION_DENIED`.
2. **Self-Assigned Admin**: Normal user creating `/admins/{uid}` with `{ role: "super_admin" }`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection on Contact**: Public visitor creating `/contactMessages/msg1` with extra key `isAdmin: true`. Expected: `PERMISSION_DENIED`.
4. **Status Forgery on Contact**: Public visitor creating `/contactMessages/msg2` with `status: "replied"` instead of `"new"`. Expected: `PERMISSION_DENIED`.
5. **PII Scrape**: Non-admin authenticated user executing `list /contactMessages`. Expected: `PERMISSION_DENIED`.
6. **Draft Blog Read**: Public visitor executing `get /blogPosts/draft-post` where `published == false`. Expected: `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/contactMessages/<200-char-invalid-id>` with special characters. Expected: `PERMISSION_DENIED`.
8. **Fake Timestamp**: Creating `/analyticsEvents/evt1` with client-supplied `createdAt` differing from `request.time`. Expected: `PERMISSION_DENIED`.
9. **Oversized Blog Content**: Admin submitting `content` > 30,000 characters. Expected: `PERMISSION_DENIED`.
10. **Invalid Event Type**: Public visitor creating `/analyticsEvents/evt2` with `eventType: "sql_inject"`. Expected: `PERMISSION_DENIED`.
11. **Analytics Scraping**: Non-admin authenticated user listing `/analyticsEvents`. Expected: `PERMISSION_DENIED`.
12. **Unauthorized Settings Mutation**: Normal authenticated user updating `/siteSettings/general` with a malicious `gaMeasurementId`. Expected: `PERMISSION_DENIED`.

## 3. Rules Coverage Matrix
- `/admins/{adminUid}`: `get` (self or admin), `list`/`create`/`update`/`delete` (admin only, `isValidAdminUser`).
- `/blogPosts/{postId}`: `get`/`list` (`resource.data.published == true` or `isAdmin()`), `create`/`update`/`delete` (admin only, `isValidBlogPost`).
- `/faqs/{faqId}`: `get`/`list` (`resource.data.visible == true` or `isAdmin()`), `create`/`update`/`delete` (admin only, `isValidFaqItem`).
- `/contactMessages/{messageId}`: `create` (public with strict `status == 'new'`, `createdAt == request.time`, `isValidContactMessage`), `get`/`list`/`update`/`delete` (admin only).
- `/siteSettings/{settingId}`: `get` (public for `general`), `create`/`update` (admin only, `isValidSiteSettings`), `list`/`delete` (denied).
- `/pageMeta/{pageKey}`: `get`/`list` (public), `create`/`update`/`delete` (admin only, `isValidPageMeta`).
- `/analyticsEvents/{eventId}`: `create` (public, `createdAt == request.time`, `isValidAnalyticsEvent`), `get`/`list`/`delete` (admin only), `update` (denied).
- `/test/{docId}`: `get` (`docId == 'connection'` only), all writes denied.
