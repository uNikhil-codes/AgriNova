# Source provenance

AgriNova's starting repository contained only a README. The functional application was imported from the exact repository requested by the user:

- Repository: https://github.com/Vinay-debug606/Krishitech
- Branch: `main`
- Imported commit: `12e9cb1` (the revision returned by the GitHub source archive during this session)

The imported files include the React frontend, FastAPI backend, Docker/NGINX configuration, database migration, example environment files, fonts, decorative chilli image and API tests.

This work redesigns that application's presentation and uses the AgriNova identity. It retains the source's API endpoints, database models, field inputs, nullable sensor semantics, Gemini adapter, crop history, listing rules, buyer/farmer permissions, trading status transitions, contact visibility and report content. Backend edits preserve farming/business rules and add display branding, a health endpoint, explicit-origin CORS, a preview-proxy-compatible session header, and optional static frontend serving for deployment. Existing database and browser-storage identifiers are intentionally retained for compatibility.

New UI code includes the glass dashboard, shared navigation, procedural instanced 3D field, visual action-first insight cards, optional device read-aloud, local Kannada font and recorded moisture visualization. Browser regression tests were updated to exercise the redesigned navigation and controls.

The decorative 3D parcel is not a reconstruction of a user's property and makes no claims about acreage, sensor hardware, crop condition, soil composition, weather or yield. Real metrics and images come only from the signed-in user's records.

Bundled Inter and Noto Sans Kannada fonts retain their accompanying Open Font License notices in `frontend/public/fonts/`. Preserve applicable third-party notices if distributing the project; confirm upstream permissions before public distribution.

The follow-up redesign replaces the information-heavy entry with a generated, decorative South Indian farm landscape, subtle 2.5D parallax, a compact animated glass menu and a separate three-step visual guide. The image is not a real user field. Instrument Serif font files include their accompanying Open Font License notice.
