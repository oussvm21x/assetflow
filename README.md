# AssetFlow

AssetFlow records who has a device, whether it is available for reassignment and what happened to it. The React client talks to an ASP.NET Core API backed by SQL Server.

## Follow one checkout

1. The client calls `POST /api/assignments` with a bearer token. See [the client adapter](src/api.ts) and [assignment routes](backend/backend/Controllers/AssignmentsController.cs).
2. [AssignmentService](backend/backend/Services/AssignmentService.cs) loads the employee and asset. It checks employee status and delegates the state transition to `MarkAsAssigned()`.
3. The service adds an assignment and asks [TimelineService](backend/backend/Services/TimelineService.cs) to record the checkout. Both use the scoped EF Core context. The timeline method calls `SaveChangesAsync` itself, so pending assignment changes can be flushed there, before the final save in checkout.
4. Use `GET /api/assignments?activeOnly=true` to see loans without a return date and `GET /api/assets/{assetId}/timeline` for the device history.

## Local setup

Use .NET 10 SDK, SQL Server with a disposable development database, the EF Core 10 CLI and Node.js 22.12+ with npm. From the repository root in Bash, set `LOCAL_SQL` to your local SQL Server connection string. Keep credentials outside Git.

```bash
cd backend/backend
export ConnectionStrings__DefaultConnection="${LOCAL_SQL:?Set LOCAL_SQL first}"
export Jwt__Issuer=assetflow-local Jwt__Audience=assetflow-client
export Jwt__Key="$(openssl rand -hex 64)"
dotnet restore
dotnet build
# If needed, install the CLI with dotnet tool install --global dotnet-ef --version 10.0.8
dotnet ef database update
dotnet run --launch-profile http
```

Open [Scalar](http://localhost:5011/scalar/v1) in Development. The client expects this API port. In another terminal at the repository root run `npm ci`, then `npm run dev -- --host 127.0.0.1` and open [the UI](http://localhost:3000).

## Checks and boundaries

- Run `npm run lint` for TypeScript checking and `npm run build` for the client bundle. These do not exercise checkout.
- Try `curl -i http://localhost:5011/api/assignments` without a token. Expect HTTP 401. For the authenticated flow you need an existing local employee with a valid BCrypt password hash. The migrations do not supply a demo login. Employee creation itself requires authorization.
- With a fixture account, sign in through `POST /api/auth/login`, check out an available device, verify one open assignment, return it via `POST /api/assignments/{id}/return`, then verify it leaves the active list.
- A sequential status check alone cannot establish correctness under simultaneous requests. A useful next test would race two independent checkouts against SQL Server and inspect both assignments and timeline entries.
- Keep this setup local. Review development logging, configuration, CORS and HTTPS before deployment.
