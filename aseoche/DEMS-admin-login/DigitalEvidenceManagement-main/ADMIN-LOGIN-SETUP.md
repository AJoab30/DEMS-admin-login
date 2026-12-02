# DEMS - Administrator Login Setup

## 1. Keep your existing MongoDB settings
Keep your existing `server/.env` file and its `MONGO_URI` and `PORT` values. Do not replace your database connection string.

Example:
```env
MONGO_URI=mongodb://127.0.0.1:27017/dems_db
PORT=5000
```

## 2. Install the updated backend packages
Open a terminal in the `server` folder:
```powershell
npm.cmd install
```

## 3. Create your one administrator account
Still inside `server`, run:
```powershell
npm.cmd run set-admin
```
Enter your chosen username and password twice. Password input is masked. Passwords must be at least 8 characters.

This creates/updates `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (bcrypt hash), and `JWT_SECRET` in `server/.env`. It does not store your password in MongoDB or in the React source.

If you run `set-admin` again, it changes the single admin account credentials.

## 4. Start the backend
```powershell
npm.cmd start
```
Expected:
- Successfully connected to MongoDB!
- Server running on port 5000
- Admin login is enabled. Evidence API routes are protected.

## 5. Start the frontend
Open a second terminal in the `client` folder:
```powershell
npm.cmd install
npm.cmd run dev
```
Open the Vite local URL shown in the terminal.

## Login behavior
- Login is required before the evidence dashboard is rendered.
- Evidence create/read/update/delete API routes require a valid administrator JWT.
- Session lifetime is 8 hours.
- Log out clears the browser token.
- “Keep me signed in” stores the token in localStorage; if unchecked, it uses sessionStorage.

## Important
- Keep `server/.env` private. Never commit it or share its contents.
- This is a coursework/local-development authentication implementation. For public production deployment, use HTTPS, rate limiting, secure cookie-based sessions, and stronger operational secret management.
