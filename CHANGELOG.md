# Changelog

All notable changes to Vault Notes are documented here.

## [1.1.1] - 2026-12-30

### Fixed
- Fixed in-app APK download failing in Android WebView due to missing CORS headers on GitHub's `release-assets.githubusercontent.com` redirect: now uses native Capacitor `Filesystem.downloadFile()` with a direct `browser_download_url` fallback.
- Parsed remote version and commit directly from the GitHub Release API body/title instead of fetching `version.json` through the CORS-blocked redirect.
- Updated updater helper text to reflect that the GitHub token is optional for public repositories.

## [1.1.0] - 2026-12-30

### Security
- Added a strict `Content-Security-Policy` meta tag in `src/index.html` restricting script and network origins.
- Removed the plaintext `pin` variable from module memory while unlocked; biometric setup now verifies and passes the PIN transiently.
- Unified PIN confirmation checks (`changePin`, `gdBackup`, `gdRestore`, `exportNotes`, `toggleBio`) behind `confirmCurrentPin()`, verifying against `meta.verifier` and enforcing brute-force lockout counters.
- Added weak-PIN rejection (`isWeakPin`) when creating or changing a PIN (repeated digits, `123456`, `654321`, `012345`, `123123`).
- Hardened `readZip()` against per-entry ZIP64 sentinel values and oversized uncompressed JSON entries (> 10 MB).
- Removed the 80ms `setTimeout` delay before `lockNow()` after backup restore.

### Reliability & CI
- Surfaced `persist()` errors (such as `QuotaExceededError`) with a visible warning toast instead of silently swallowing them.
- Added request timeouts (30s) and an in-flight double-tap guard (`gdBusy`) to Google Drive backup/restore calls.
- Extracted `KDF_ITER = 200000` constant.
- Included the app version (`package.json`) in the rolling `latest` GitHub Release title and notes.

## [1.0.0] - 2026-12-30

### Added
- About Vault Notes section with version, build commit/date, note/label stats, last Drive backup, and encryption details.
- In-app GitHub Releases updater supporting private repos via an optional read-only GitHub token stored encrypted in the vault.
- Rolling `latest` GitHub Release publishing (`vault-notes.apk` + `version.json`).
- Android signing keystore and credentials moved to GitHub Actions Secrets, with `.gitignore` added.
- Core Keep-style notes/checklists, labels, PIN + biometric lock, AES-256-GCM encryption, Google Keep import/export, and Google Drive backup/restore.
