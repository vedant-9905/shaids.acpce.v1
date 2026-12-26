# Privacy Policy

**Effective Date:** December 2026  
**Project:** SHAIDS – Student Hub of AI & Data Science  
**Institution:** Department of Artificial Intelligence & Data Science, A. C. Patil College of Engineering (ACPCE), Navi Mumbai  
**Authors & Copyright Holders:** Vedant Mahamunkar & Jay Nagavkar

---

## 1. Overview

This Privacy Policy explains how information is handled on the **SHAIDS** web platform (`shaids-acpce-v1.vercel.app`). SHAIDS is the official informational and community portal of the Department of Artificial Intelligence & Data Science at A. C. Patil College of Engineering (ACPCE), Navi Mumbai.

---

## 2. Information Displayed on the Platform

Public pages on the SHAIDS platform display departmental information curated by authorized administrators, including:

- Institutional and departmental leadership profiles and messages (Principal, Head of Department, and SHAIDS Student Office Bearers)
- Student committee member names, roles, academic committee years (from `2026-27` onwards), graduation years, skills, and public portfolio/social links
- Faculty names, designations, qualifications, research domains, and institutional contact email addresses
- Departmental events, fest results, student capstone projects, NPTEL certifications, academic toppers, domain awards, and event photo galleries

All displayed profiles and media are published for academic and departmental showcase purposes, sourced from public institutional information, voluntarily submitted details, or department-authorized records.

---

## 3. Data Collection, Browser Storage & Third-Party Services

- **Public Visitors:** We do not require account registration, sell visitor data, or run advertising networks or cross-site tracking cookies.
- **Functional Browser Storage:** The platform uses browser `localStorage` and `BroadcastChannel` strictly for theme preference (`dark`/`light`/`system`), instant local content caching, and cross-tab live updates.
- **Performance Telemetry:** The live portal uses **Vercel Speed Insights** for aggregate, anonymous Core Web Vitals performance metrics (hosted on **Vercel**).
- **Backend Infrastructure (`Supabase`):** Departmental content, admin authentication, and compressed raster media uploads (JPG, PNG, WebP, GIF stored in `shaids-assets`) are hosted on **Supabase**. Standard infrastructure request metadata is governed by Supabase's Privacy Policy (`https://supabase.com/privacy`).
- **Admin Sessions & Invites:** Administrative authentication at `/admin` is verified server-side via Supabase Auth (`getUser()`, plus TOTP 2FA `AAL2` when enrolled). Session tokens are stored ephemerally in browser `sessionStorage` without background auto-refresh, immediately revoked on logout, leaving `/admin`, closing the tab, or after **3 minutes of inactivity**. Private admin onboarding stores only SHA-256-hashed, single-use, email-locked invite tokens server-side in `admin_invites` (inaccessible to public clients) and emails links over authenticated SMTP; invited admins set passwords directly in encrypted Supabase Auth.

---

## 4. External Links

The platform links to external websites (such as ACPCE, LinkedIn, Instagram, GitHub, Unsplash, and curated Google Drive / study links). We are not responsible for the privacy practices or content of external third-party websites.

---

## 5. Content Updates or Removal Requests

If any student, faculty member, or contributor wishes to have their personal information, profile photo, or event photograph corrected or removed, please contact the **Department of AI & Data Science, ACPCE** or reach out via our official channels. Requests are processed within **15 working days**.

---

## 6. Contact & Policy Updates

- **Instagram:** https://instagram.com/shaids_acpce/
- **LinkedIn:** https://www.linkedin.com/company/shaids-acpce

This Privacy Policy may be revised periodically as the platform evolves. Any updates will be reflected both on `/privacy` and in this document.
