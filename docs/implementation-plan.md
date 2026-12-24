# Monetin Showcase Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Publish the approved Monetin directory with functional discovery and linked detail/profile pages.
**Architecture:** Next.js App Router pages read a local catalog JSON. Server-render content and statically generate detail/category/profile routes; client components handle search, gallery and dialogs. No database or authentication is necessary.
**Tech Stack:** Next.js 16, React, TypeScript, CSS, local open-source fonts, Playwright.
**Spec:** docs/spec.md

## Global Constraints
- Indonesian copy and approved cream/terracotta visual direction.
- Minimum 12 works, 6 creators, 4 categories, one data source.
- No ratings, buyer or sales counts; fictional content identified honestly.
- Mobile/desktop accessibility and working navigation.

## Review Focus
- Empty, accented, mixed-case and whitespace searches.
- Invalid category/work/creator slugs return a proper not-found page.
- Missing real member links never pretend to purchase or contact.
- Keyboard dialogs close correctly and restore focus.
- Narrow viewports and long words never cause page overflow.

## Task 1: Catalog and discovery
Files: data/catalog.json, lib/catalog.mjs, lib/catalog.d.mts, tests/catalog.test.mjs.
Consumes: none. Produces: catalog, filterWorks(query, category), getCreator(id), formatPrice(work).
- [ ] Write failing tests for data minimums, relationships, creator/keyword search, category intersection and empty results.
- [ ] Implement data and shared selectors; run `node --test tests/catalog.test.mjs` expecting all pass.

## Task 2: Approved public interface
Files: app/**, components/**, public/art/**, public/avatars/**.
Consumes: catalog/selectors. Produces: homepage, category, work, creator and informational pages.
- [ ] Build layout, reusable cards, search/categories, detail gallery, creator profile, accessible dialogs and honest sample actions.
- [ ] Run typecheck and production build; check mobile/desktop and invalid routes with Playwright.

## Task 3: Release
Files: README.md, playwright.config.ts, tests/e2e.spec.ts, pnpm-lock.yaml.
- [ ] Run full tests, fix material findings and capture desktop/mobile screenshots.
- [ ] Commit source, create GitHub macan8080 repository, push main, import in Vercel.
- [ ] Verify public URL and repository integration, then provide both links.
