# Monitor desktop and administration implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver the approved monitor-frame website, proximity dock, smooth continuous sections, authenticated content management and persistent moderated submissions.

**Architecture:** Keep Next.js and the existing routes. A server-read private Vercel Blob JSON document becomes the single runtime catalog and submission source; the repository JSON supplies the initial example catalog. A client catalog context supplies consistent live content to cards and discovery. Server-only environment variables hold the password hash and session signing secret. Existing GitHub integration deploys code automatically.

**Tech Stack:** Next.js, React, TypeScript, CSS, Node crypto standard password/session primitives, Zod validation, Vercel Blob, Playwright.

**Spec:** Approved conversation summary and `../../../../monetin-monitor-concept-v1.png`.

## Global constraints
- Preserve home section order, all existing detail/category/profile URLs, 14 sample works and 6 creators.
- No ratings, sales or purchaser counts. No credentials in source or public responses.
- Admin username is supplied by environment. User-selected password is configured as a salted hash only.
- Work/creator/category CRUD, archive, preview, demos, real moderation queue and publication are required.
- Monitor layout uses document scrolling, accessible anchors, desktop proximity magnification and reduced-motion support. Phone content remains readable.
- Private submissions/contact fields never appear in the public catalog.

## Review focus
- Concurrent admin writes return a conflict rather than silently overwriting another edit.
- Invalid external URLs, broken references, oversized bodies and unexpected fields are rejected server-side.
- Forged/expired sessions and cross-origin mutations cannot access admin writes or submissions.
- Missing storage/secrets fail closed for mutations; public seed remains usable.
- Keyboard/touch users retain navigation; history restores directory position.

### Task 1: Persistence, validation and authentication
- [x] Add failing tests for catalog validation, public filtering, signed-session expiry/tampering, origin checks and durable rate windows.
- [x] Implement focused server-only storage/auth modules and validated API handlers. Use private JSON ETag writes, safe URL schemes, secure HttpOnly cookies and persistent per-IP limits.
- [x] Verify unit tests pass and no credentials are tracked.

### Task 2: Monitor experience and live catalog
- [x] Add CatalogProvider and server public-catalog reads across every route.
- [x] Implement monitor/wallpaper, window headers, scroll-aware dock with proximity scale, image magnification and restrained reveals. Preserve browser scroll behavior.
- [x] Test search/category/detail routes, dock anchors, touch layout, reduced motion, no overflow and live data propagation.

### Task 3: Admin and real submissions
- [x] Build admin login and forms for works, creators, categories, demos and submissions, with preview and explicit publish/archive actions.
- [x] Replace local draft download with validated persisted submission and honest receipt. Add private contact and moderation, rate limits, honeypot and same-origin enforcement.
- [x] Verify login failure/success/logout, unauthorized writes, CRUD, publication, submission receipt and approval/rejection.

### Task 4: Release
- [x] Configure private Blob storage and server-only secrets in Vercel using the already signed-in account.
- [x] Run typecheck, unit tests, production build, desktop/mobile E2E, visual review and a fresh whole-change review.
- [x] Upload reviewed code through the connected private GitHub repository without rewriting its existing history; wait for Vercel Ready.
- [x] Verify public site and admin login on production, remove only test content, return URLs and operational notes.

## Verification record

Production Vercel Ready after canonical Blob ETag fix. Unit11/11; public browser tests16/16 across desktop and phone; real admin publication/moderation workflow passed against production; phone admin layout/navigation passed. Fresh independent review has no unresolved findings. Runtime catalog restored to14 works,6 creators,5 categories, no test submissions.
