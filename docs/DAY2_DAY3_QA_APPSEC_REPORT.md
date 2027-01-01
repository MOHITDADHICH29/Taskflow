# TaskFlow — Day 2 & Day 3 Progress, QA & AppSec Report

**Date:** January 1, 2027  
**Recipient / Stakeholder:** Pranit  
**Application:** TaskFlow (`https://mohitdadhich29.github.io/Taskflow/`)  
**Walkthrough Video (`DAY 2 PROGRESS.mp4`):** https://drive.google.com/file/d/1Chb3USdz_JYt0crQWMez___fJyPtp5xQ8/view?usp=sharing  
**Constraints:** Zero-budget stack; responsive mobile layout verified.

---

## 1. Day 2 Walkthrough Scope Summary

1. **Collaboration & Integrations:** Second-account flow, task creation with links, labels, comments, Google Calendar integration, and file sharing.
2. **Access Lifecycle:** Role changes and access revocation updates across accounts.
3. **Security & Quality Checks:** Supabase Row-Level Security (RLS) enforcement, cross-account RBAC checks, and Lighthouse / meta-tag verification.
4. **Repository Security History:** Git history documenting the security upgrade from the default setup to 256-bit.

---

## 2. Test Accounts & Target Identifiers

| Role / Entity | Identifier |
| :--- | :--- |
| **Owner (Account B)** | `dadhichmohit16@gmail.com` (`0b077587-3bc4-4545-a1cf-492334452244`) |
| **Non-Owner / Revoked (Account A)** | `moh.dad.rt23@dypatil.edu` (`ac05651f-bfdb-4b1e-b3ad-4934c4aacab7`) |
| **Target Board (`demo`)** | `0eaeebc8-7d85-4b70-8cd2-37d3f8bd7f85` |
| **Target Task (Write/Delete Test)** | `b768f4af-8d49-4ebf-86c7-bec5c418bf6f` |

---

## 3. Errors, Test Results, Problems & Solutions

| ID | Area | Problem / Error Encountered | Verification / Result | Root Cause & Solution | Status |
| :- | :--- | :--- | :--- | :--- | :--- |
| **E-01** | **UI Role-Gating** | Non-owner saw read-only banner while owner/access UI showed mismatched state across account switches. | Owner sees **Add Member by Email**; non-owner sees read-only banner after hard refresh. | Strict `isOwner` check (`currentUser.id === boardOwnerId`), inline `403`/`42501` handling, and no optimistic mutations in `src/components/MembersAccessPage.jsx`. | **FIXED** |
| **E-02** | **Auth State Caching** | Stale board/member state could linger when switching accounts. | Clean reset on sign-out and user-ID change. | Updated `onAuthStateChange` in `src/App.jsx` to clear `boards`, `boardStats`, `activeBoardId`, `currentView`, `columns`, `tasks`, and `taskModalState` on `SIGNED_OUT` or `prevUserId !== nextUserId`. | **FIXED** |
| **E-03** | **DB Ownership Sync** | `boards.owner_id` (`0b077587-...`) did not match `board_members.user_id` (`ac05651f-...`, `role = 'owner'`) on `demo`. | Grant and revoke flows behave consistently in UI. | Aligned `public.board_members` ownership record in Supabase SQL Editor. | **FIXED** |
| **E-04** | **Cross-Account RLS & Revocation** | Attempted cross-account reads, task `PATCH`/`DELETE`, role escalation, and post-revocation calls. | `200 []` across `READ boards`, `READ tasks`, `READ members`, and `ESCALATE role`. | Enforced via Supabase RLS policies on `public.boards`, `public.board_members`, and `public.tasks`. | **PASS** |
| **E-05** | **QA Console Typo (Non-Blocking)** | Placeholder `"REAL_BOARD_ID"` triggered `400` (`22P02` invalid UUID syntax). | Re-ran with `0eaeebc8-7d85-4b70-8cd2-37d3f8bd7f85` → `200 []`. | Replaced placeholder with actual board UUID; no app defect. | **CLOSED** |
| **E-06** | **Lighthouse & Meta Tags** | Meta-tag and performance audit in Day 2 scope. | _Add Lighthouse scores / audit notes here._ | _Record any SEO/meta/CSP tweaks applied._ | **PENDING LOG** |

---

## 4. Evidence & Screenshots

Saved under `docs/evidence/`:

* ![Non-owner read-only view before sync](./evidence/01-ui-bug-non-owner-before-fix.png)
* ![Owner invite card before sync](./evidence/02-ui-bug-owner-before-fix.png)
* ![Console check (isOwner: false)](./evidence/03-console-owner-mismatch.png)
* ![Supabase SQL ownership mismatch row](./evidence/04-sql-db-mismatch.png)
* ![Post-revocation 200 [] across all 4 checks](./evidence/05-post-revocation-pass.png)

```text
[POST-REVOCATION] READ boards: 200 []
[POST-REVOCATION] READ tasks: 200 []
[POST-REVOCATION] READ members: 200 []
[POST-REVOCATION] ESCALATE role: 200 []
```
