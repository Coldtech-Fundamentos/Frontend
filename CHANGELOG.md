# Changelog

## [1.0.0](https://github.com/Coldtech-Fundamentos/Frontend/releases/tag/v1.0.0)

### Added

- Connect Angular to the Frigora API Gateway for assets, monitoring, maintenance,
  reporting, technician management, and reviews.
- Let owners submit maintenance requests without choosing a provider. Signed-in
  providers see a limited listing, and the first provider to accept a request
  gets access to its details.
- Add a Vercel presentation build that connects to the Docker backend on the
  presenter's computer, plus CI for browser tests and both Angular builds.

### Changed

- Remove the bundled mock server and its account fixture, direct uploads to a
  public photo host, and user-directory lookups from maintenance views.
- Document setup, contributing, and the MIT License.

### Backend compatibility

Use Backend `develop` with the open maintenance queue and presentation-origin
support. Backend `v1.0.0` does not include these changes. See the
[presentation setup](README.md#present-from-vercel-with-a-local-backend).
