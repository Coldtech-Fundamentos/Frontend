# Frigora Frontend

Angular application for managing sites, refrigeration equipment, alerts, reports,
and maintenance requests. It connects to
[Frigora Backend](https://github.com/Coldtech-Fundamentos/Backend) through the API
Gateway.

## Run locally

Requirements: Docker Desktop with Compose for the backend, and Node.js 22.12+
(22.x) or 24.x with npm for Angular.

1. In the **Backend** repository, configure `.env` using its
   [README](https://github.com/Coldtech-Fundamentos/Backend#run-the-local-stack)
   and start backend `v1.0.0` or a compatible later version:

   ```bash
   docker compose up --build --wait
   ```

   Verify that [Swagger UI](http://localhost:8080/swagger-ui/index.html) responds.
2. From the root of this **Frontend** repository:

   ```bash
   cd Frigora-Frontend-main
   npm ci
   npm start
   ```

3. Open [http://localhost:4200](http://localhost:4200). Register an `Owner` to
   create sites, equipment, and requests, and a `Provider` to receive requests
   and manage technicians. Use separate test accounts.

Angular sends `/api/v1/...` requests to its own origin. During development,
[`proxy.conf.json`](Frigora-Frontend-main/proxy.conf.json) forwards them to the
Gateway at `127.0.0.1:8080`. Configure backend credentials in the Backend
repository's `.env` file.

## Build and serve

Run `npm run build` from `Frigora-Frontend-main/`. The output is written to
`dist/Frigora-Frontend/browser/`. Configure your web server to serve those static
files, forward `/api/**` to the Gateway without rewriting the path, and serve
`index.html` for Angular routes such as `/auth/login`. The `npm start` proxy is
for development only.

## Repository layout

```text
.
├── README.md
├── CONTRIBUTING.md
├── AGENTES.md
├── LICENSE.md
└── Frigora-Frontend-main/
    ├── angular.json
    ├── package.json
    ├── proxy.conf.json
    ├── public/i18n/        # English and Spanish translations
    └── src/
        ├── app/            # Views, state, and HTTP clients by domain
        └── environments/   # Build configuration
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for test commands and the development
workflow. The code is distributed under the [MIT License](LICENSE.md).
