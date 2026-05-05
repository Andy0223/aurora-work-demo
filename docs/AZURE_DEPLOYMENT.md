# Azure Deployment Notes

This demo is designed to be Azure-ready, while staying lightweight enough for an interview work demo.

## Recommended Azure Services

- Microsoft Entra ID for staff SSO.
- Azure App Service or Azure Container Apps for the Next.js web app and Express API.
- Azure SQL or Cosmos DB for production persistence.
- Azure Key Vault for secrets.
- Application Insights for logs, traces, and performance monitoring.
- GitHub Actions for CI/CD.

## Environment Variables

```bash
NEXT_PUBLIC_API_URL=https://aurora-api.example.azurewebsites.net
AURORA_API_PORT=4000
AURORA_DATA_FILE=/home/site/wwwroot/data/aurora-store.json
AZURE_TENANT_ID=<tenant-id>
AZURE_CLIENT_ID=<client-id>
```

## Deployment Path

1. Create two Azure App Service apps or two Container Apps: one for `web`, one for `api`.
2. Replace `POST /api/auth/sso` mock behavior with Microsoft Entra ID token validation.
3. Replace the JSON store with Azure SQL or Cosmos DB.
4. Store connection strings and Entra settings in Key Vault.
5. Set `NEXT_PUBLIC_API_URL` on the web service.
6. Run CI on pull requests and deploy from the main branch.

## CI/CD Expectations

The included GitHub Actions workflow runs:

- `npm ci`
- `npm run typecheck`
- `npm run test`
- `npm run build`

Production deployment steps can be appended after the build job once the Azure subscription, resource group, and publish profile are available.
