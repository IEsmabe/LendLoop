# Creating the first LendLoop administrator

Admin accounts are not created through the public student registration form. The first administrator is provisioned by a trusted operator using the one-time CLI setup script.

## Requirements

- Node.js dependencies installed in the `server` directory.
- A `server/.env` file configured with the MongoDB connection string (`MONGO_URI`).
- Access to the MongoDB database that the deployed LendLoop backend uses.

## Create an admin account (PowerShell)

Open PowerShell in the `server` directory and run:

```powershell
$env:ADMIN_NAME = "Ian Karl S. Esmabe"
$env:ADMIN_EMAIL = "iesmabe@adnu.edu.ph"
$secure = Read-Host "Create an admin password (12+ characters)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  npm run create-admin
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:ADMIN_NAME -ErrorAction SilentlyContinue
  Remove-Item Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
}
```

The script refuses to overwrite an existing account. It creates a verified, active account with the `ADMIN` role and hashes the password before saving it. Use a unique password and never commit it or put it in source code.

**Important:** Ensure `server/.env` points to the intended database. Running this script against your local MongoDB creates a local admin only; running it against the production MongoDB creates the admin for the deployed application. Do not share your MongoDB URI or admin password.

## Sign in

Open LendLoop and choose **Admin Login**. Use the admin email and password. The login endpoint is shared, but the frontend checks the returned role and the backend continues to enforce admin permissions on protected admin endpoints.

Public student registration always creates a `STUDENT` account. There is no public admin registration endpoint.
