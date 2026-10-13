# EventHub role-based redesign — implementation notes

## Scope and preservation

This update extends the existing React + TypeScript + Vite frontend and FastAPI + SQLAlchemy + SQLite backend. It does not replace the application with a mockup or reset the existing database. `Backend/eventhub.db` in this archive is byte-for-byte unchanged from the uploaded project. The application creates a timestamped `.pre_role_redesign_YYYYMMDD_HHMMSS.bak` backup before applying the new startup schema changes to an existing SQLite file.

## Implemented changes

### Backend, permissions, and persistence

- `Backend/app/security.py`: protected requests now reject missing, disabled/deleted, and unsupported-role accounts; role decisions use the current database record, not the JWT role claim.
- `Backend/app/database.py`: SQLite foreign-key enforcement is enabled on connections.
- `Backend/app/main.py`: adds a backup-before-migration guard, incrementally adds `users.is_active` and `services.is_deleted`, creates the organization-request table, and normalizes existing role capitalization to lowercase.
- `Backend/app/models.py` and `Backend/app/schemas.py`: add persisted organization-affiliation requests, account enablement, and service soft-deletion fields.
- `Backend/app/routers/auth.py`: organizer signup now stores organization details as a pending request; vendor signup remains separate and creates a pending vendor application atomically. Public signup cannot create admins.
- `Backend/app/routers/organizations.py`: only admins can create/edit official organizations and review requests. Organizers can submit an affiliation request; approval creates or links the official organization, and rejection is recorded.
- `Backend/app/routers/events.py`: organizers can create/update events only under their own account and an approved organization affiliation. Events with booking/request history cannot be deleted silently.
- `Backend/app/routers/users.py`: admin-created accounts receive hashed permanent initial passwords; admins can delete accounts. Accounts with historical references are anonymized and disabled so business history remains intact; unreferenced accounts are removed. The last active administrator cannot be deleted.
- `Backend/app/routers/services.py`: vendors can update only their own services; inactive/deleted services are excluded from organizer discovery; admin deletion is a soft delete that preserves booking history.
- `Backend/app/routers/vendors.py`, `requests.py`, and `bookings.py`: discovery requires approved vendors and active services; deleted/inactive services cannot be newly booked or quoted; vendor service lists exclude deleted records.
- Added backend regression tests in `Backend/tests/test_role_security.py` and development test dependencies in `Backend/requirements-dev.txt`.

### Frontend

- `Frontend/src/App.tsx`: role-specific navigation, organizer affiliation insights and request status, admin organization-request approval/rejection, user deletion confirmation, service edit/deactivation/deletion controls, and vendor-focused business/service/booking overview.
- Organizer signup collects organization name, type, and contact email, with clear pending-review messaging.
- Admin Add User form includes password confirmation and show/hide controls; an existing organization can optionally be associated with a newly created organizer.
- A persistent light/dark toggle is available on authenticated screens and the login/signup screen. The initial theme follows the saved preference or system preference.
- `Frontend/src/lib/api.ts`: typed API methods for organization requests, user deletion, service deletion, and service editing.
- `Frontend/src/styles.css`: dark-theme overrides and styles for role-specific insights and organization request cards.

## Database migration behavior

The source SQLite file is preserved in the archive. On startup, the backend checks for missing schema elements and creates a timestamped backup before altering an existing database. It adds only the required columns/tables; it does not drop or recreate existing tables. If the database has not yet received the older vendor-onboarding migration, run that migration first as described in `Backend/README.md`.

Account deletion deliberately preserves historical records: when an account is referenced by events, reviews, vendor profiles, service requests, or organization requests, the account is anonymized, assigned the non-login `deleted` role, disabled, and omitted from the active Users list. Tokens issued before deletion are rejected. Service deletion similarly marks a service inactive/deleted instead of deleting its row, preserving historical booking references.

## Verification performed

- `python -m compileall -q app tests` — passed.
- `python -m pytest -q` in `Backend` — **8 passed**. Coverage includes non-admin permission denial, pending organizer affiliation, admin approval, service activation/deactivation persistence, inactive-service booking rejection, soft service deletion with preserved booking history, admin-created account login, old-token invalidation, last-admin protection, SQLite foreign-key enforcement, and vendor service ownership.
- Migration smoke test against a disposable copy of the uploaded SQLite database — passed. The four existing user rows and existing organization count were preserved; the new columns/table were added and a timestamped backup was created.
- `npx tsc -b` in `Frontend` — passed.
- Full Vite production bundle — **not verified in this Linux environment**. The uploaded `node_modules` contains Windows Rollup native packages but not `@rollup/rollup-linux-x64-gnu`; an attempt to fetch the Linux optional package timed out. Run `npm install` and `npm run build` on Windows to verify the production bundle with the correct platform binary.
- Browser-based visual QA at desktop/tablet/mobile sizes was not available here, so the visual result still needs a local browser pass.

## Run instructions (Windows / VS Code)

Backend, from a PowerShell terminal:

```powershell
cd C:\Projects\DBS\EventHub\Backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If this is an older database that has not yet received vendor-onboarding fields, stop the backend and run the existing migration first:

```powershell
python migrate_vendor_onboarding.py
```

Frontend, in a second PowerShell terminal:

```powershell
cd C:\Projects\DBS\EventHub\Frontend
npm install
npm run dev
```

Keep your existing local `.env` files and secrets; the archive intentionally does not include `.env`, virtual environments, `node_modules`, or build output. Open the Vite URL printed in the terminal, and use `http://127.0.0.1:8000/docs` to inspect the API.

## Remaining verification / limitations

- No browser automation or real multi-browser session test was available; confirm responsive behavior, dark-mode contrast, modal scrolling, and cross-session status refresh in your local browser.
- The project schema does not define service prices, so the UI does not invent pricing data.
- Vendor booking status changes remain constrained by the existing booking workflow; this update does not add a new vendor-side status transition policy.
- The production Vite bundle needs to be built on Windows (or after installing the matching Linux Rollup optional dependency). TypeScript validation alone is not a production-build pass.
