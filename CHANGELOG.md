# Changelog

All notable changes to Vault Notes are documented here.

## [1.2.2] - 2026-12-30

### Improved
- **Google Drive backup & restore flow:** Now lets you select your Google account and review/confirm the backup details (account email, existing backup / created timestamp, and backup size) **before** prompting for your PIN.
- Prevented auto-lock from interrupting the Google account picker (`pickerOpen = true` during `gdAuth()`).

## [1.2.1] - 2026-12-30

### Improved
- **Google Drive backup:** Added a progress dialog with a real upload progress bar (`XMLHttpRequest`), the Google account email being backed up to, and backup size.
- **Google Drive restore:** Added a progress dialog showing the Google account email, when the backup was created, backup size, and real download progress (`XMLHttpRequest`), plus a structured confirmation dialog before restoring.
- Displayed the last backup's Google account email alongside the timestamp in the menu sheet and **About Vault Notes**.

## [1.2.0] - 2026-12-30

### Added
- Native Android `ApkInstallerPlugin` (registered in `MainActivity.java`) using `FileProvider` + `ACTION_VIEW` (`application/vnd.android.package-archive`) to launch the Android package installer directly after downloading and verifying SHA-256 — matching `SMART-SMS-Plus` (no file manager or share sheet).
- Added `android.permission.REQUEST_INSTALL_PACKAGES` to `AndroidManifest.xml` in CI, with automatic handling for Android 8+'s "Install unknown apps" setting prompt.
- Renamed the updater action button from **Download APK** to **Update now**.

## [1.1.2] - 2026-12-30

### Security
- Removed the GitHub token save UI and `settings.ghToken` logic (no longer needed for public Releases); any legacy saved token is automatically purged from the vault on unlock.
- Added SHA-256 integrity verification (`crypto.subtle.digest`) for downloaded APKs using the `digest` field from GitHub's Releases API.
- Hardened `applyBackup()` to strictly validate `meta.salt`, `meta.iter` bounds (`100,000`–`1,000,000`), `meta.verifier`, and `data` ciphertext objects before overwriting live vault data.
- Split CI into least-privilege `build` (`contents: read`) and `publish` (`contents: write`) jobs, pinned `@capacitor/assets@4.0.0`, and upgraded GitHub Actions to Node 24-ready versions (`checkout@v7`, `setup-node@v7`, `setup-java@v6`, `upload-artifact@v7`, `download-artifact@v8`).
- Tightened the post-file-picker `pickerOpen` auto-lock reset timeout from 4s to 1s.

### Fixed & Accessibility
- Removed `user-scalable=no` from the viewport meta tag so pinch-to-zoom works.
- Included checklist `done` states in `dupKey()` during import deduplication.
- Replaced hardcoded `200000` in `openAbout()` with `KDF_ITER`.
- Updated release error copy for public repositories.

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
