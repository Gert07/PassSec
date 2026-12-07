# PassSec

Frontendiga ja backendiga veebiapi kontode ning paroolide haldamiseks.

Projektitahvel: https://github.com/users/Gert07/projects/1/views/1?layout=table

## Arendajad

Martin Gert Puura ja Katri Lotamõis.

## Backend setup

From the project root:

## powershell
cd backend
npm ci
Copy-Item .env.example .env

npm test
npm run build
npm start

## Authentication endpoints

- `POST /auth/register`: create an account (#19).
- `POST /auth/login`: sign in and set the JWT cookie (#20, #33).
- `POST /auth/logout`: revoke the current JWT and clear its cookie (#20).

The existing `/users` and `/authentication` routes also remain available.
`GET /authentication` checks the current session; JWT refresh is separate work (#34).

Logout uses the `RevokedTokens` table to reject a signed-out token after a restart
or on another server using the same database. Only a SHA-256 token hash and its
expiry are stored. Each login creates a different token.

With `SYNC=true`, the existing model sync creates this table. With `SYNC=false`,
apply [the SQL migration](backend/migrations/20261207-revoked-tokens.sql) to the
configured database before starting the updated backend. Expired entries can be
removed with `DELETE FROM RevokedTokens WHERE ExpiresAt <= UTC_TIMESTAMP();`.


