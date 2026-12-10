# LendLoop
Student-to-student borrowing and lending platform for ADNU.

## First administrator setup

Admin accounts cannot be created from the public student registration form. The first administrator is provisioned by an authorized operator using a one-time server script.

The initial administrator is restricted to **iesmabe@adnu.edu.ph**.

1. Open a terminal in the `server` folder.
2. Make sure the server's local `.env` points to the intended MongoDB database and contains `MONGO_URI`.
3. Set the following temporary PowerShell environment variables (use the exact account email):
   ```powershell
   $env:ADMIN_NAME = "Ian Karl S. Esmabe"
   $env:ADMIN_EMAIL = "iesmabe@adnu.edu.ph"
   $env:ADMIN_PROMOTE_EXISTING = "true"
   npm run create-admin
   Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PROMOTE_EXISTING
   ```
4. If the account already exists, the script grants that exact account the `ADMIN` role, marks the university email as verified, and preserves its existing password. If it does not exist, set `ADMIN_PASSWORD` to a new password of at least 12 characters before running the script.
5. Remove any temporary password environment variable after setup. Never commit credentials or the `.env` file.

Run the script only against the database where you intend the admin account to exist. For the deployed app, use the production MongoDB connection securely from your local environment; do not put database credentials in GitHub.

## Signing in

The authentication screen has separate **Student Login**, **Register**, and **Admin Login** tabs. Registration always creates a student account. Admin Login accepts only an account whose database role is `ADMIN`; the backend checks the requested role before issuing a session token.
