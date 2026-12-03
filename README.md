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
   and start a backend build with the open maintenance queue (from Backend
   `develop`; Backend `v1.0.0` does not include the queue):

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
   create a site, equipment, and a maintenance request. Sign in as a `Provider`
   and open **Service List** to see available requests. Use separate test
   accounts for each role.

Angular sends `/api/v1/...` requests to its own origin. During development,
[`proxy.conf.json`](Frigora-Frontend-main/proxy.conf.json) forwards them to the
Gateway at `127.0.0.1:8080`. Configure backend credentials in the Backend
repository's `.env` file.

## Maintenance requests

Owners submit requests without selecting a provider. Signed-in providers see
the request number, type, and priority in **Service List → Available requests**.
The first provider to accept a request can open the details and assign a
technician from their roster. Customer details, site and equipment names, and
the description are kept out of the open list. Earlier requests that were
assigned directly remain visible to their original participants.

## Present from Vercel with a local backend

Import this repository in Vercel, set the **Root Directory** to
`Frigora-Frontend-main`, and set the production branch to `main`. The included
`vercel.json` builds the static presentation profile and serves Angular routes.
No application data or credentials are needed in Vercel.

In the **Backend** repository, add the exact Vercel HTTPS origin to the local
`.env` (without a trailing slash), then recreate the Gateway:

```dotenv
ANGULAR_PRESENTATION_ORIGIN=https://your-project.vercel.app
```

```bash
docker compose up -d api-gateway
```

Open the Vercel site in a current Chrome browser **on the computer running
Docker** and allow local-network access if prompted. The browser connects
directly to `http://127.0.0.1:8080`; the server on Vercel never connects to your
backend. Keep Docker running and use synthetic accounts and records. Opening the
same link on a different device does not give it access to your PC.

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
