# MediStore – Website Design and Build Prompt

A medical store billing website for Indian pharmacies. This document has two parts: the full design (what the website does, its screens, database and security), and a ready-to-paste prompt for building it with React for the frontend and Node.js, Express, Mongoose, JWT and bcrypt for the backend.

## 1. What the website does

A shop owner creates an account, signs in, records medicines with their price and GST, adds customers, and creates bills. Every bill is saved against the customer, so a customer's medicine history can be found in seconds by typing their mobile number.

**Users**

- **Owner:** registers the shop, manages everything, can add staff.
- **Staff:** created by the owner. Can bill and search customers, cannot change prices, delete records or manage users.

**Main jobs of the website**

1. Record medicines with name, price and Indian GST.
2. Create GST bills quickly.
3. Store customer details and their medicine purchase records.
4. Find a customer instantly by mobile number.

## 2. Screens

| Screen | What the user sees and does |
| --- | --- |
| Register | Owner name, email, mobile, password, shop name, shop address and state, shop GSTIN, drug licence number. |
| Login | Email and password. Clear message if the account is locked. |
| Dashboard | Today's sales, this month's sales, low-stock medicines, medicines expiring within 60 days, recent bills, a mobile-number search box always visible at the top. |
| Medicines | Table with search and paging. Add and edit form with a live GST breakdown (price before GST, CGST, SGST, selling price). Archive button. |
| Customers | Table with search and paging. Add and edit form: name, mobile, address, optional GSTIN. |
| Customer search (by mobile) | Type a mobile number or its first digits. Results appear as you type. Opening a customer shows their details, total spent, every bill, and a list of medicines they bought with last purchase date and quantity. |
| New bill | Pick or search a customer by mobile (or choose walk-in). Search medicines, set quantity, see line totals and GST update live. Choose payment method. Save and print. |
| Bill view | Printable GST invoice: shop details and GSTIN, customer details, items with HSN, GST split, totals in rupees and words, bill number and date. Cancel bill button (owner only). |
| Bills list | Filter by date, customer, payment method. |
| Profile | Shop details, change password, sign out of all devices. |

## 3. Key workflows

**Register and sign in**

1. The owner registers with shop details. The account is created with role owner.
2. Sign-in sets short-lived secure cookies. Sessions renew quietly and can be revoked.

**Add a medicine**

1. Enter name, generic name, manufacturer, HSN code, price, whether the price includes GST (MRP) or not, GST rate (0, 5, 12, 18 or 28), stock, expiry date.
2. The server checks everything and stores the price in paise (whole numbers).

**Find a customer by mobile number**

1. The user types digits in the search box.
2. A full 10-digit number is an exact match on an indexed field, so it is fast even with lakhs of customers.
3. Partial digits (starting digits) also use the index.
4. The result shows customer details and their purchase history.

**Create a bill**

1. Choose the customer (search by mobile) or walk-in.
2. Add medicines and quantities. The browser shows a preview, but the server recalculates everything.
3. On save, the server in one database transaction: checks stock and expiry, deducts stock, takes the next bill number, saves the bill with a copy of each medicine's name, price and GST rate, and writes an audit log entry.
4. If anything fails, nothing is saved.

**Customer's medicine record** No separate record is typed in. It is built from the customer's saved bills, so it is always accurate: every medicine bought, how many times, last date, last price.

## 4. Database design (MongoDB with Mongoose)

Every collection except the counter holds an `owner` field. Every query is filtered by the signed-in owner, so one shop can never see another shop's data.

**Owner (users)**

- name, email (unique, lowercase), mobile, passwordHash (never returned), role (owner or staff), parentOwner (for staff), isActive
- shop: name, GSTIN, drug licence number, address (line, city, state, PIN)
- failedLoginAttempts, lockUntil, passwordChangedAt, createdAt

**RefreshToken (sessions)**

- user, tokenHash (the token itself is never stored), family, expiresAt, revokedAt, userAgent, ip
- Expires automatically using a TTL index.

**Medicine**

- owner, name, genericName, manufacturer, form, hsnCode, pricePaise, priceMode (exclusive or inclusive), gstRate, stock, expiryDate, isActive
- Unique together: owner + name + manufacturer (case-insensitive).

**Customer**

- owner, name, mobile, address (line, city, state, PIN), gstin (optional), isActive, createdAt
- **Unique index on owner + mobile.** This is the fast-lookup index for mobile search. Prefix searches use an anchored match so the same index serves them.

**Sale (bill)**

- owner, customer, customerSnapshot (name, mobile at time of sale), billNumber (unique per owner), billDate, supplyType (intra or inter), paymentMethod, status (completed or cancelled)
- items: medicine, name, hsnCode, quantity, unitPricePaise, gstRate, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise
- totals: taxable, cgst, sgst, igst, grandTotal
- Indexes: owner + billNumber (unique), owner + customer + billDate, owner + billDate, owner + items.medicine

**Counter**

- One atomic counter per owner per financial year for bill numbers, so two bills saved at once never get the same number.

**AuditLog**

- owner, user, action, entity, entityId, ip, time. Records sign-ins, failed sign-ins, medicine price changes, bills created or cancelled, customer changes, password changes. Never stores passwords or tokens.

## 5. API outline

All routes are under /api. Everything except register, login and refresh needs a valid session.

- **Auth:** POST register, POST login, POST refresh, POST logout, POST logout-all, GET me, PATCH change-password
- **Staff (owner only):** POST, GET, PATCH deactivate
- **Medicines:** GET list and search, GET one, POST, PATCH, DELETE (archive). Writes owner only.
- **Customers:** GET list, GET by-mobile (exact or prefix), GET one with purchase history, POST, PATCH, DELETE (archive)
- **Bills:** POST create, GET list with filters, GET one, POST cancel (owner only), GET printable invoice
- **Dashboard:** GET summary
- **Health:** GET health

## 6. GST rules

- Each medicine has an HSN code and a GST rate. Since 22 September 2025 most medicines (HSN 3004) are charged 5%, down from 12%, and a named list of life-saving drugs is 0% (nil). Other items a shop sells, such as some supplements, cosmetics or devices, can be 12% or 18%, so the rate is chosen per item. A new medicine defaults to 5%.
- Price can be entered before GST or including GST (MRP). The server extracts or adds GST accordingly.
- The shop is in West Bengal: its GST state code is 19 and its GSTIN must start with 19. A sale to a West Bengal customer is intra-state, so 5% GST splits into 2.5% CGST and 2.5% SGST (the SGST goes to West Bengal). A sale to a customer in any other state is inter-state and charged IGST. Walk-in customers are treated as West Bengal. The customer's state, taken from their address, decides which applies.
- All maths is done in integer paise. Rounding is done per line.
- The shop GSTIN is printed on every invoice. Customer GSTIN is optional.
- Confirm the correct GST slab and HSN code for each medicine with your CA before real use.

## 7. Security features

**Passwords and accounts**

- bcrypt with cost 12. bcrypt only reads the first 72 bytes, so passwords are limited to 72 bytes and at least 10 characters with a mix of letters and numbers.
- Same error message for wrong email and wrong password, and the same response time for unknown emails.
- Account lock for 15 minutes after 5 failed sign-ins, plus per-IP rate limiting on login and register.
- Changing the password signs out all other devices.

**Sessions and JWT**

- Short-lived access token (15 minutes) and a longer refresh token (7 days), both in httpOnly, Secure, SameSite=Strict cookies. Tokens are never put in localStorage or the page.
- JWT uses a fixed algorithm (HS256), a long secret from the environment, and checks issuer, audience and expiry.
- Refresh tokens rotate on every use. Only a hash is stored. If an old token is reused, the whole session family is revoked.
- Logout and logout-all revoke refresh tokens. The user is re-checked in the database on every request, so deactivated staff lose access immediately.

**Access control**

- Role checks on the server for every route.
- Every database query includes the owner. Record IDs from the browser are never trusted on their own.
- Staff cannot change prices, archive records, cancel bills or manage users.

**Input and injection**

- Every body, query and parameter is validated with Zod or Joi in strict mode. Unknown fields are rejected, and objects like {"$gt":""} are rejected to stop NoSQL injection.
- Search text is escaped before it is used in a pattern.
- Mobile numbers must be 10 digits starting 6 to 9. PIN, GSTIN and HSN formats are checked.
- Request body limit of 10kb, page size capped at 50.

**Web protections**

- helmet security headers with a strict Content-Security-Policy, hpp, locked-down CORS (one allowed origin), and no x-powered-by header.
- CSRF protection: SameSite=Strict cookies plus a required custom header on every write request.
- Cache-Control no-store on API responses.

**Data integrity**

- Money stored as integer paise. Totals recalculated on the server only.
- Bill creation runs in a MongoDB transaction. Stock is deducted with a conditional atomic update, so two bills can never oversell the same stock.
- Expired medicines cannot be billed.
- Bills are never edited or deleted. A cancelled bill restores stock and keeps its history.
- An idempotency key on bill creation stops duplicate bills from double clicks.

**Privacy and operations**

- Customer mobile numbers and addresses are personal data. Logs never contain passwords, tokens or full mobile numbers.
- Errors never reveal stack traces or database details.
- Secrets only in environment variables. The app refuses to start without a strong JWT secret.
- MongoDB Atlas with IP allow-list, a dedicated database user, encryption at rest, and daily backups with a tested restore.
- HTTPS everywhere, HSTS, npm audit in the build, dependency updates, health check endpoint.
- Review India's data protection and pharmacy rules with a qualified professional before going live.

## 8. Suggested folder structure

- backend/src/config (env, db)
- backend/src/models (Owner, RefreshToken, Medicine, Customer, Sale, Counter, AuditLog)
- backend/src/routes, controllers, services (billing and GST logic live in services)
- backend/src/middleware (auth, roles, validate, rateLimit, errorHandler, csrf)
- backend/src/utils (gst, tokens, logger)
- backend/tests (unit and API tests)
- frontend/src (pages, components, api client, auth context)

## 9. The prompt (copy everything under this heading)

Build a complete, secure web application called MediStore for Indian medical shops. Use Node.js 20, Express 4, Mongoose 8 on MongoDB, JWT (jsonwebtoken) and bcrypt. Use Zod for validation. Build the whole frontend in React 18 as a single-page app with Vite, React Router and plain CSS. It talks to the backend only through the /api routes. Work in phases, finish and test each phase before the next, and give me complete runnable code with a README.

**Purpose** A shop owner registers an account and signs in. They record medicines with price and Indian GST, create customers, and create GST bills. Each bill is stored against the customer, so the customer's medicine purchase history can be found quickly by searching their mobile number.

**Roles** Owner (full access) and staff (created by the owner; can bill and search customers; cannot edit prices, archive records, cancel bills or manage users). There is no way to self-register as staff.

**Database (Mongoose models)**

- Owner: name, email (unique, lowercase), mobile, passwordHash (select false), role, parentOwner, isActive, shop {name, gstin, drugLicenseNo, address {line1, city, state, pin}}, failedLoginAttempts, lockUntil, passwordChangedAt, timestamps.
- RefreshToken: user, tokenHash, family, expiresAt (TTL index), revokedAt, userAgent, ip.
- Medicine: owner, name, genericName, manufacturer, form, hsnCode, pricePaise (integer), priceMode (exclusive or inclusive), gstRate (0, 5, 12, 18, 28), stock, expiryDate, isActive. Unique on owner + name + manufacturer with case-insensitive collation.
- Customer: owner, name, mobile, address {line1, city, state, pin}, gstin (optional), isActive. Create a unique index on owner + mobile. This index is used for fast lookup by mobile number.
- Sale: owner, customer, customerSnapshot {name, mobile}, billNumber, billDate, supplyType (intra or inter), items \[{medicine, name, hsnCode, quantity, unitPricePaise, gstRate, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise}\], totals {taxablePaise, cgstPaise, sgstPaise, igstPaise, grandTotalPaise}, paymentMethod (cash, upi, card, credit), status (completed, cancelled), idempotencyKey. Indexes: owner + billNumber unique, owner + customer + billDate, owner + billDate, owner + items.medicine, owner + idempotencyKey unique sparse.
- Counter: atomic bill number sequence per owner per financial year (format like 2026-27/000123).
- AuditLog: owner, user, action, entity, entityId, ip, createdAt.

**Features**

1. Register, login, refresh, logout, logout-all, me, change password.
2. Owner creates and deactivates staff accounts.
3. Medicine create, list with search and paging, view, edit, archive. Show a live GST breakdown in the form. The server recalculates GST.
4. Customer create, list, edit, archive, with name, mobile and address.
5. Search customer by mobile: GET /api/customers/by-mobile?mobile=... supports an exact 10-digit match and a starting-digits match (anchored pattern so the index is used). Return customer details, total spent, recent bills, and a medicine history (each medicine bought, number of purchases, last purchase date, last quantity), built from the customer's Sale records with an aggregation pipeline. Put a mobile search box on every page header with results as you type (debounced).
6. Billing: choose customer by mobile or walk-in, add medicines and quantities, preview totals, save. On save, in one MongoDB transaction: validate stock and expiry, deduct stock with a conditional atomic update, take the next bill number from Counter, save the Sale with copies of the medicine name, HSN, price and GST rate, and write an AuditLog entry. Reject duplicate submissions using an idempotency key.
7. GST: price before GST or including GST (MRP). The shop state defaults to West Bengal (GST state code 19) and the shop GSTIN must start with 19. If the customer's state is also West Bengal, or the customer is a walk-in, split GST into equal CGST and SGST halves; for any other state charge IGST. Keep a list of Indian states with their GST state codes. New medicines default to 5% (HSN 3004), nil-rated drugs use 0%, and other items can use 12% or 18%. Keep the rate list configurable, because rates change. Do all maths in integer paise with per-line rounding. Write unit tests for the GST functions.
8. Bills list with filters, a printable invoice page (shop GSTIN, customer details, items with HSN, GST split, totals in rupees and words), and owner-only cancel that restores stock and keeps the record.
9. Dashboard: today and monthly sales, low stock, medicines expiring in 60 days, recent bills.

**Security requirements (all mandatory)**

- bcrypt cost 12. Limit passwords to 72 bytes and require at least 10 characters with letters and numbers. Use a dummy hash comparison so unknown emails take the same time as wrong passwords. Same error message for both.
- Lock the account for 15 minutes after 5 failed logins. Rate limit login, register and refresh per IP, and add a general API limit.
- JWT HS256 with a secret of at least 32 characters from environment variables (the app must refuse to start otherwise), issuer and audience checks. Access token 15 minutes and refresh token 7 days, both in httpOnly, Secure (in production), SameSite=Strict cookies. Never use localStorage. Rotate refresh tokens on each use, store only their hash, and revoke the whole family if an old token is reused. Re-check the user in the database on every request.
- Role-based authorization middleware on every route. Add the owner to every database query so one shop can never read or change another shop's data. Write tests that prove this.
- Validate every body, query and parameter with strict Zod schemas. Reject unknown fields and operator objects such as $gt to prevent NoSQL injection. Escape search text. Validate mobile (10 digits starting 6 to 9), PIN, GSTIN and HSN formats. Check ObjectId parameters. Limit body size to 10kb and page size to 50.
- helmet with a strict Content-Security-Policy and HSTS, hpp, CORS limited to one configured origin with credentials, no x-powered-by, Cache-Control no-store on API responses.
- CSRF protection using SameSite=Strict cookies plus a required X-Requested-With header on all write requests.
- A central error handler that never leaks stack traces or database details. Use a structured logger that never logs passwords, tokens or full mobile numbers.
- Never edit or delete bills. Archive medicines and customers instead of deleting them.
- Audit log for logins, failed logins, price changes, bills created and cancelled, customer changes and password changes.
- Environment variables for all secrets with an .env.example. Add a /api/health endpoint, graceful shutdown, and npm audit in the scripts.
- README section on production: HTTPS, MongoDB Atlas IP allow-list and dedicated database user, backups and restore test, and a note to verify GST and legal requirements with a CA and lawyer.

**Testing** Use Vitest or Jest with Supertest and mongodb-memory-server. Cover: register and login, lockout, forged and expired tokens, refresh rotation and reuse detection, role restrictions, cross-owner access being blocked, NoSQL injection attempts, GST calculations, mobile search (exact and prefix), billing with stock deduction, overselling prevented under concurrent bills, expired medicine blocked, duplicate bill prevented by idempotency key, bill cancel restoring stock.

**Frontend** Build it with React function components and hooks, React Router, an auth context for sign-in state, and an api.js client. Pages: register, login, dashboard, medicines, customers, customer detail with history, new bill, bill view and print, bills list, profile. Use React Router v6 for all routing. Public routes: /login and /register. Protected routes, nested under one layout route with a guard that redirects to /login: / (dashboard), /medicines, /customers, /customers/:id, /bills, /bills/new, /bills/:id and /profile. Add an owner-only guard for staff management, a catch-all not-found route, and lazy-loaded pages. Use Link and NavLink for navigation, and keep the customer mobile search in the layout header so it works on every route. show clear error messages, make it responsive for a shop counter laptop and phone, make it keyboard friendly for fast billing, and send the X-Requested-With header with every request and credentials included. In development, proxy /api to the backend in vite.config so the cookies stay same-site.

**Deliverables** Project structure, all code files, .env.example, seed script to create the first owner, tests, and a README with setup and run steps. After each phase, tell me what was built and how to run its tests.
