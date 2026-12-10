# Creating the first LendLoop administrator

Admin accounts are not created through the public student registration form. The first administrator is provisioned by a trusted operator using the one-time CLI setup script.

## Requirements

- Node.js dependencies installed in the `server` directory.
- A `server/.env` file configured with the MongoDB connection string (`MONGO_URI`).
- Access to the MongoDB database that the deployed LendLoop backend uses.

## Provision the designated first administrator

The initial setup script is intentionally restricted to **iesmabe@adnu.edu.ph**.

Open PowerShell in the `server` directory and run:

```powershell
$env:ADMIN_NAME = "Ian Karl S. Esmabe"
$env:ADMIN_EMAIL = "iesmabe@adnu.edu.ph"
$env:ADMIN_PROMOTE_EXISTING = "true"
$secure = Read-Host "Set a new admin password only if this email has no existing account (12+ characters)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  npm run create-admin
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  Remove-Item Env:ADMIN_PASSWORD, Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PROMOTE_EXISTING -ErrorAction SilentlyContinue
}
```

- If the email already exists, the script grants that exact account the `ADMIN` role, marks its ADNU email as verified, activates it, and preserves its current password. The password prompt is not used in this case.
- If the email does not exist, the entered password must be at least 12 characters; the script creates the account and stores only its bcrypt hash.
- If the existing account should not be promoted, do not run this script.

## Important database note

Ensure `server/.env` points to the intended database. Running the script against a local MongoDB creates a local admin only. To provision the deployed app, use the production MongoDB URI securely in your local `.env` while running the script. Do not share the URI or commit `.env` or credentials.

## Sign in

Open LendLoop and choose **Admin Login**. Use `iesmabe@adnu.edu.ph` and the existing password (if the account already existed) or the new password set during setup.

The authentication endpoint checks the requested role before issuing a token. Student registration always creates a `STUDENT` account; public admin registration is not available.
