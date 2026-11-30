# Production database backup and recovery

Sentinel's production database is hosted on Neon PostgreSQL. Use Neon's managed restore capabilities and an independent logical backup. A backup is not verified until it has been restored into a separate recovery target.

## 1. Neon point-in-time recovery

1. Open the Neon Console and select the Sentinel production project.
2. Review the available restore/history window and the production branch.
3. Use Neon's Backup & Restore workflow to select the intended recovery point.
4. Prefer restoring to a separate branch or recovery target first so the data can be inspected without redirecting production traffic.
5. Verify the recovered branch, tables, and expected records before changing application connection settings.
6. For a production cutover, review the target branch and connection details before updating Render's `DB_URL` and `FLYWAY_DB_URL`.

The available history window and restore options depend on the Neon plan and project configuration. Confirm the current Console workflow before performing a production restore. Data written after the selected recovery point may not be present.

## 2. Create an independent logical backup

Use PostgreSQL client tools compatible with the server version and Neon's direct (unpooled) connection. Do not use the pooled application connection for backup utilities.

Set these variables in a secure PowerShell session using values from Neon: `NEON_DIRECT_HOST`, `NEON_DATABASE`, `NEON_DIRECT_USERNAME`, and `NEON_DIRECT_PASSWORD`.

```powershell
$env:PGPASSWORD = $env:NEON_DIRECT_PASSWORD
$backupFile = ".\sentinel-$(Get-Date -Format 'yyyyMMdd-HHmmss').dump"
pg_dump --format=custom --no-owner --host $env:NEON_DIRECT_HOST --username $env:NEON_DIRECT_USERNAME --dbname $env:NEON_DATABASE --file $backupFile
$dumpExitCode = $LASTEXITCODE
Remove-Item Env:PGPASSWORD
if ($dumpExitCode -ne 0) { throw "pg_dump failed with exit code $dumpExitCode" }
Write-Host "Created backup: $backupFile"
```

Store the dump in encrypted storage outside the Git repository. Never commit database dumps or credentials.

## 3. Rehearse a restore into a separate target

Create or select a separate Neon recovery database/branch. Set `NEON_RECOVERY_HOST`, `NEON_RECOVERY_DATABASE`, `NEON_DIRECT_USERNAME`, and `NEON_DIRECT_PASSWORD`. Confirm the target carefully; do not rehearse against production.

```powershell
$env:PGPASSWORD = $env:NEON_DIRECT_PASSWORD
pg_restore --clean --if-exists --no-owner --host $env:NEON_RECOVERY_HOST --username $env:NEON_DIRECT_USERNAME --dbname $env:NEON_RECOVERY_DATABASE $backupFile
$restoreExitCode = $LASTEXITCODE
Remove-Item Env:PGPASSWORD
if ($restoreExitCode -ne 0) { throw "pg_restore failed with exit code $restoreExitCode" }
```

The `--clean --if-exists` flags remove conflicting objects in the target database. Use them only after confirming the recovery target.

After restoring:
1. Confirm expected tables and representative row counts.
2. Point a non-production backend instance at the recovery target.
3. Confirm Flyway validation and application startup.
4. Test authentication and core project/service/endpoint/metrics flows.
5. Record restore duration, missing data, and manual steps.

## 4. Recovery checklist

- [ ] Neon history/restore window is understood and suitable for the recovery objective.
- [ ] A recent logical dump exists outside the repository.
- [ ] Backup storage is access-controlled and encrypted.
- [ ] A restore has been rehearsed against a separate target.
- [ ] The restored database passes application-level checks.
- [ ] Render database variables can be updated without committing credentials.
- [ ] Recovery procedure and expected data-loss window are recorded.

Do not claim recovery readiness until the restore rehearsal succeeds. Review the target database, recovery point, and expected data loss before production cutover.