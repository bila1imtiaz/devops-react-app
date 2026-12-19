# DevOps Task Board – React frontend with Docker & Jenkins CI/CD

A small React (Vite) app used to demonstrate containerization, Docker Hub publishing
and an automated Jenkins pipeline.

| Command | Purpose |
|---|---|
| `npm run dev` | local dev server |
| `npm run test:ci` | Vitest unit + component tests, JUnit report (`reports/junit.xml`), coverage gate |
| `docker build -t d4rkkkk/devops-react-app:1.0.0 .` | multi-stage production image (nginx) |
| `docker run -d -p 3000:80 d4rkkkk/devops-react-app:1.0.0` | run it on http://localhost:3000 |

## Pipeline (`Jenkinsfile`)
Checkout → Install & Test (node:22-alpine container, JUnit + coverage published, build fails on
test errors) → Build Image → Push to Docker Hub (`dockerhub-creds`) → Deploy (container on port 3000 + smoke test).
Triggered by SCM polling every 2 minutes (or a GitHub webhook to `/github-webhook/`).
