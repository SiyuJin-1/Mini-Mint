# GitHub Actions CI/CD Pipeline

This directory contains GitHub Actions workflows for automated testing, building, and deployment.

## 📁 Workflow Files

### `ci.yml`
- **Purpose**: Main CI/CD pipeline
- **Triggers**: Push to main/develop branches, pull requests
- **Actions**:
  - Installs dependencies
  - Runs tests
  - Builds the application
  - Performs security audits
  - Uploads build artifacts

### `test.yml`
- **Purpose**: Run tests and build verification
- **Triggers**: Push to main/develop branches, pull requests
- **Actions**:
  - Tests client and server builds
  - Checks TypeScript compilation
  - Runs linting (when configured)

### `deploy.yml`
- **Purpose**: Deploy to production
- **Triggers**: Push to main branch only
- **Actions**:
  - Builds the application
  - Deploys to hosting service (configurable)

### `env-example.yml`
- **Purpose**: Example of using environment variables
- **Note**: This is for reference only

## 🔧 Configuration

### Required Secrets
To use deployment features, add these secrets in your GitHub repository settings:

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:

```
# For Vercel deployment
VERCEL_TOKEN=your_vercel_token
ORG_ID=your_org_id
PROJECT_ID=your_project_id

# For Heroku deployment
HEROKU_API_KEY=your_heroku_api_key

# For AWS deployment
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key

# For your application
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_jwt_secret
```

### Environment Variables
The workflows use these environment variables:
- `NODE_ENV`: Set to `production` for deployment
- `PORT`: Server port (default: 5000)

## 🚀 How It Works

1. **Push Code**: When you push code to main or develop branch
2. **Trigger Workflow**: GitHub Actions automatically starts the workflow
3. **Install Dependencies**: Downloads and installs all required packages
4. **Run Tests**: Executes any tests you have configured
5. **Build Application**: Compiles TypeScript and builds the app
6. **Deploy**: If on main branch, deploys to your hosting service

## 📊 Monitoring

- View workflow runs in the **Actions** tab of your GitHub repository
- Each workflow run shows:
  - ✅ Success (green checkmark)
  - ❌ Failure (red X)
  - ⏳ In progress (yellow circle)

## 🛠️ Customization

### Adding Tests
1. Create test files in your project
2. Add test scripts to `package.json`
3. Uncomment test commands in the workflow files

### Adding Linting
1. Install ESLint: `npm install --save-dev eslint`
2. Configure ESLint in your project
3. Uncomment linting commands in the workflow files

### Custom Deployment
1. Choose your hosting service (Vercel, Heroku, AWS, etc.)
2. Uncomment the relevant deployment section in `deploy.yml`
3. Add the required secrets to your repository

## 🔍 Troubleshooting

### Common Issues

1. **Build Fails**
   - Check if all dependencies are installed
   - Verify TypeScript compilation
   - Check for syntax errors

2. **Tests Fail**
   - Ensure test files are properly configured
   - Check test environment setup

3. **Deployment Fails**
   - Verify secrets are correctly set
   - Check hosting service configuration
   - Review deployment logs

### Getting Help
- Check the **Actions** tab for detailed logs
- Review GitHub Actions documentation
- Check your hosting service documentation
