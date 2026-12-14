# Temperature Converter — GitHub Actions CI/CD to AWS S3

A small temperature-converter project used to demonstrate a CI/CD pipeline with GitHub Actions, automated Python checks, and passwordless AWS authentication through GitHub Actions OIDC.

The repository contains two separate parts:

- **Static frontend:** a browser-based Celsius/Fahrenheit converter. GitHub Actions uploads only the files in `frontend/` to a dedicated prefix in an S3 bucket.
- **Flask API:** a small Python API with automated tests. It is retained as an application/CI example; this workflow does **not** deploy or run Flask on S3.

S3 stores static files. It does not execute the Flask application.

## Architecture

```text
                    Pull request / push to main
                                |
                                v
                         GitHub Actions
                                |
                                v
                      Python CI quality gates
                   +------------+------------+
                   |            |            |
                 Flake8       Pytest       Bandit
                                              |
                                          pip-audit
                                |
                         CI must pass
                                |
                   Push to main only?
                                |
                         Yes    |    No
                          |     |     +--> Stop (no deploy)
                          v
                   GitHub Actions OIDC
                          |
                          v
                        AWS STS
                          |
                    Assume IAM role
                          |
                          v
                  Amazon S3 bucket/prefix
                  temperature-converter/
                          |
                          v
                 Static frontend assets
```

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       └── cicd.yaml
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── app.py
├── test_app.py
├── requirements.txt
└── README.md
```

## What the frontend does

- Accepts a temperature in Celsius or Fahrenheit.
- Converts it to the other unit in the browser.
- Validates empty and invalid input.
- Provides a responsive layout and an accessible live result announcement.
- Uses plain HTML, CSS and JavaScript; no frontend build step or package manager is required.

## CI pipeline

The `ci` job runs for pull requests targeting `main` and pushes to `main`.

| Check | Purpose |
|---|---|
| Flake8 | Checks Python code style and common errors |
| Pytest | Runs the Flask API tests |
| Bandit | Scans Python code for common security issues |
| pip-audit | Checks installed project dependencies against known vulnerability advisories |

Run the checks locally:

```bash
python -m pip install -r requirements.txt
python -m pip install flake8 pytest bandit pip-audit

flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
flake8 . --count --max-complexity=10 --max-line-length=127 --statistics
pytest
bandit -r . -lll
pip-audit -r requirements.txt
```

## Deployment to AWS

Deployment runs only after CI succeeds on a push to `main`. Pull requests run the CI checks but do not deploy.

The deploy job:

1. Requests a GitHub OIDC identity token.
2. Uses AWS STS to assume the configured IAM role.
3. Uploads the contents of `frontend/` to the `temperature-converter/` prefix in the S3 bucket.
4. Uses `--delete` only within that deployment prefix so obsolete frontend files are removed without syncing or deleting unrelated bucket objects.

The workflow does not upload the Flask source, tests, README, or GitHub workflow files.

### AWS configuration required

Before deployment can succeed, the AWS account must have:

- A GitHub OIDC identity provider configured for `token.actions.githubusercontent.com`.
- An IAM role whose trust policy allows this repository's `main` branch to assume it.
- An IAM permissions policy scoped to the target bucket and the `temperature-converter/*` object prefix.
- The target S3 bucket already created in `eu-west-2`.

The deployment role needs permission to list the target bucket and write/delete objects under the deployment prefix. Keep the trust policy restricted to this repository and branch; do not use broad account-wide trust.

The workflow currently references the existing role and bucket configuration. Confirm that the role trust policy, bucket name, region and permissions match your AWS account before merging or running a production deployment.

### Is the S3 content publicly accessible?

This workflow uploads the static assets; it does not change S3 Block Public Access, create a bucket policy, enable S3 static website hosting, or configure CloudFront.

To serve the frontend to visitors, configure an approved delivery method separately, such as a private S3 origin behind CloudFront. Do not make the bucket public just to make the pipeline appear successful.

## Flask API

The Flask API remains in the repository and is tested by CI. It exposes:

- `GET /` — health response.
- `GET /convert?celsius=25` — converts Celsius to Fahrenheit.
- A missing `celsius` parameter returns HTTP 400.

Run it locally:

```bash
python -m pip install -r requirements.txt
python app.py
```

Then open `http://localhost:8080/` or try `http://localhost:8080/convert?celsius=25`.

The static frontend currently performs its conversion in browser JavaScript; it does not call this Flask API. Hosting the API would require a separate runtime such as a container service or application platform.

## Security decisions demonstrated

- GitHub OIDC instead of long-lived AWS access keys in GitHub Secrets.
- Temporary AWS credentials issued through AWS STS.
- A deployment job separated from CI and gated on successful CI.
- Deployment restricted to pushes to `main`.
- Deployment limited to the frontend directory and a dedicated S3 prefix.
- No public-access or CloudFront configuration changes made by the workflow.

## Scope and limitations

This is a learning and portfolio project, not a claim of a production deployment. The workflow and application checks should pass in GitHub Actions, and the AWS-side OIDC trust and S3 permissions must be verified in the target account. A successful file upload alone does not prove that the frontend is publicly served.

## Technologies

Python · Flask · HTML · CSS · JavaScript · GitHub Actions · GitHub OIDC · AWS STS · IAM · Amazon S3 · Flake8 · Pytest · Bandit · pip-audit

## Author

**Jane Obikwelu**  
Cloud / DevOps Engineer  
AWS · Cloud Infrastructure · DevSecOps · Kubernetes · Terraform
