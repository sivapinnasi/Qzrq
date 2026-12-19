# QZRQ M32.3 — Native Desktop Release Validation & Public Release Preparation

## Objective

Prepare QZRQ for its first public release by validating the actual native desktop application, Windows installer, GitHub Actions release workflow, Python SDK distribution, and release documentation.

Starting commit: `ea8e1b8`

Branch: `main`

Previous qualification: RELEASE CANDIDATE QUALIFIED WITH LIMITATIONS.

This is a release engineering milestone. Do not implement M33 or introduce unrelated features.

## CRITICAL RELEASE RULES

1. Do not publish a GitHub release without successful build validation.
2. Do not publish a Python package without clean-environment installation testing.
3. Do not create a final release tag until release prerequisites pass.
4. Do not force-push or rewrite Git history.
5. Do not claim a native desktop build succeeded based on an SPA build.
6. Do not claim a provider is live-verified without actual API or hardware evidence.
7. Do not submit paid hardware jobs without explicit user approval.
8. Do not fabricate screenshots, test results, installation results, or release artifacts.
9. Preserve the current M32 and M32.1 architecture.
10. Do not delete or modify existing functionality unnecessarily.

# PHASE 1 — ENVIRONMENT AND REPOSITORY VERIFICATION

Inspect:

- Git branch and latest commit.
- Git working-tree status.
- Remote synchronization.
- Tauri configuration.
- Rust toolchain.
- Node.js and npm versions.
- Python version.
- Release workflows.
- SDK packaging configuration.

Confirm that the repository is clean before starting.

Identify whether a network-enabled build environment is available.

Do not assume Cargo dependencies are installed.

# PHASE 2 — NATIVE TAURI BUILD

Inspect `src-tauri/` completely.

Verify:

- Tauri v2 configuration.
- Rust dependencies.
- Application identifier.
- Product name.
- Version.
- Window configuration.
- Application icons.
- Bundle configuration.
- Required plugins.
- OS credential storage.
- PTY integration.
- Permissions and capabilities.

Run:

```bash
cargo check --manifest-path src-tauri/Cargo.toml
```

Then run the actual Tauri build using the repository's configured build command.

Verify the generated native artifacts.

For Windows, inspect the generated installer format and confirm the output files actually exist.

If the current environment cannot download Rust dependencies, use the network-enabled GitHub Actions runner for validation.

Do not mark native validation as passed until the build logs and artifacts confirm success.

# PHASE 3 — WINDOWS INSTALLATION TEST

If a native installer is successfully generated:

1. Install QZRQ in a clean Windows environment or Windows virtual machine.
2. Launch the installed application.
3. Verify startup without the development server.
4. Verify window rendering.
5. Open the circuit editor.
6. Create and edit a circuit.
7. Open the QASM editor.
8. Verify QASM parsing and generation.
9. Open the integrated terminal.
10. Verify real operating-system shell behavior.
11. Verify file access.
12. Verify application shutdown and restart.
13. Verify credentials are not exposed.
14. Inspect application logs for errors.

Record the Windows version and installation environment.

If a clean installation environment is unavailable, mark installation testing NOT RUN.

# PHASE 4 — GITHUB ACTIONS RELEASE WORKFLOW

Inspect:

- `.github/workflows/release.yml`
- `.github/workflows/publish.yml`

Verify:

- Tag patterns.
- Build matrix.
- Windows build configuration.
- macOS build configuration.
- Linux build configuration.
- Dependency installation.
- Artifact upload.
- Release permissions.
- Version extraction.
- Signing and notarization requirements.
- Secret configuration.
- Workflow failure behavior.

Run a non-publishing build workflow if possible.

If the release workflow currently triggers public publishing or release creation on tag push, ensure a safe validation workflow is available separately.

Do not create a public release during this validation phase.

For each operating system, report:

- Build configuration exists.
- Build actually executed.
- Build succeeded or failed.
- Artifact generated.
- Installer tested or not tested.

Do not claim macOS or Linux support merely because a workflow matrix lists those platforms.

# PHASE 5 — PYTHON SDK DISTRIBUTION

Inspect:

`packages/qzrq-sdk/`

Build the Python distribution locally.

Use an isolated virtual environment.

Verify:

```bash
python -m pip install --upgrade pip
python -m pip install .
qzrq --version
```

Also test installation from the generated wheel.

Verify:

- Package imports.
- CLI entry point.
- Circuit validation.
- Compilation APIs.
- Evidence verification.
- Provider discovery.
- Execution API compatibility.
- Dependency declarations.
- Package metadata.
- License inclusion.
- README inclusion.

If supported, use `twine check` on generated distributions.

Do not publish to PyPI.

Do not claim the package is available on PyPI.

# PHASE 6 — RELEASE VERSIONING

Inspect version consistency across:

- `package.json`
- `src-tauri/tauri.conf.json`
- `src-tauri/Cargo.toml`
- `packages/qzrq-sdk/pyproject.toml`
- Any existing version constants.
- Git tags.

Establish a clear release-version policy.

Keep desktop and SDK versioning independent where necessary.

Do not arbitrarily change versions.

Do not create a final release tag during this phase.

# PHASE 7 — SECURITY AND DISTRIBUTION AUDIT

Inspect:

- Application credential storage.
- API token redaction.
- Logs.
- Exported evidence.
- Research archives.
- Desktop permissions.
- Shell execution.
- Provider extension boundaries.
- Distribution contents.
- Dependencies.

Verify that installers and SDK packages do not contain:

- API credentials.
- Local `.env` files.
- Private keys.
- Personal user data.
- Local databases.
- Development-only secrets.
- Unnecessary development files.

# PHASE 8 — RELEASE DOCUMENTATION

Ensure the following public documentation is accurate:

- `README.md`
- `CHANGELOG.md`
- `INSTALLATION.md`
- `USER_GUIDE.md`
- `PROVIDER_SUPPORT.md`
- `SDK_DOCUMENTATION.md`
- `SECURITY.md`

Prepare a release notes draft.

The release notes must distinguish:

- Implemented features.
- Verified capabilities.
- Provider limitations.
- Known issues.
- Installation requirements.

Do not claim full OpenQASM 3.0 compliance. Describe the implemented supported subset.

Do not claim full provider certification.

Do not advertise unsupported native platforms.

# PHASE 9 — RELEASE CANDIDATE REPORT

Generate a local report:

`QZRQ_M32_3_RELEASE_VALIDATION_REPORT.md`

Include:

1. Starting commit.
2. Final commit.
3. Git branch and working-tree status.
4. Environment details.
5. Native Rust build results.
6. Windows installer results.
7. Windows clean installation results.
8. GitHub Actions results.
9. Python wheel results.
10. Clean Python installation results.
11. Security audit results.
12. Version consistency.
13. Release documentation status.
14. Provider verification status.
15. Outstanding blockers.

Use explicit statuses:

- VERIFIED
- FAILED
- NOT RUN
- BLOCKED
- PARTIALLY VERIFIED

Final qualification:

- RELEASE READY
- RELEASE READY WITH LIMITATIONS
- NOT READY

Do not mark RELEASE READY if native desktop packaging has not been successfully built and tested.

# PHASE 10 — GIT REQUIREMENTS

If corrections are necessary, make only release-related changes.

Run all affected tests again.

Review the complete Git diff.

Commit verified changes to `main`.

Suggested commit:

`chore(release): validate native desktop and SDK distributions`

Push the verified commit to the existing remote.

Do not force-push.

Do not push release tags.

Do not publish PyPI packages.

Do not create GitHub releases.

# FINAL RESPONSE

Report:

- Exact commit hash.
- Exact commands executed.
- Actual test counts.
- Native installer build status.
- Windows installation status.
- Python wheel status.
- Clean-environment SDK installation status.
- GitHub Actions validation.
- Security findings.
- Remaining release blockers.
- Final release qualification.

Never claim success without actual build logs or verified artifacts.