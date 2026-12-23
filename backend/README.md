# Backend

This folder is reserved for the restaurant backend.

Planned features:
- Customer accounts and login sessions
- Cart and order checkout API
- Admin menu management
- Admin order dashboard
- Payment integration

## Admin Login

The admin login uses environment variables from `backend/.env`.

To reset a forgotten local admin password:

1. Open `backend/.env`.
2. Change `ADMIN_PASSWORD` to the new password you want.
3. Set `ADMIN_EMAIL` to the email you want to use for dashboard access. If `ADMIN_EMAIL` is missing, the backend falls back to `ADMIN_USERNAME`.
4. Restart the backend with `npm run dev` from the `backend` folder.

## MongoDB Collections

Mongoose creates collections when data is first saved.

- `users`: customer accounts created from the customer register page.
- `orders`: checkout orders. Logged-in customer orders include `customerId`.

The admin login is still environment-based. Customer login is stored in MongoDB.
