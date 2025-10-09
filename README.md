# Personal Finance Tracker

A comprehensive personal finance management application with AI-powered analysis features to help you better manage your personal finances.

## ✨ Features

### 📊 Financial Management
- **Transaction Records**: Add, edit, and delete income and expense records
- **Category Management**: Customize income and expense categories with icons and colors
- **Budget Management**: Set monthly, weekly, or annual budgets with real-time tracking
- **Account Management**: Manage multiple accounts (cash, savings, credit cards, etc.)

### 🤖 AI-Powered Analysis
- **Spending Pattern Analysis**: Identify spending habits based on transaction data
- **Budget Alerts**: Smart notifications for budget overrun risks
- **Savings Opportunities**: Discover potential areas for savings
- **Personalized Recommendations**: Provide targeted financial advice

### 📈 Data Visualization
- **Dashboard**: Intuitive display of financial overview and trends
- **Chart Analysis**: Income/expense trend charts, category pie charts, etc.
- **Statistical Reports**: Detailed financial statistics and analysis

### 🔒 Security Features
- **Data Encryption**: Local data encrypted storage
- **User Authentication**: JWT token authentication
- **Privacy Protection**: Data stored locally only, not uploaded to external servers

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern user interface
- **TypeScript** - Type safety
- **Tailwind CSS** - Responsive design
- **Recharts** - Data visualization
- **React Router** - Route management
- **Vite** - Fast build tool

### Backend
- **Node.js** - Server runtime environment
- **Express** - Web framework
- **SQLite** - Lightweight database
- **TypeScript** - Type safety
- **JWT** - Authentication
- **OpenAI API** - AI analysis features

## 📦 Installation and Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/SiyuJin-1/Mini-Mint.git
cd Mini-Mint
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all sub-project dependencies
npm run install:all
```

### 3. Environment Configuration
```bash
# Copy environment configuration file
cp env.example .env

# Edit .env file to configure necessary environment variables
```

### 4. Start the Application
```bash
# Development mode (starts both frontend and backend)
npm run dev

# Or start separately
npm run dev:client  # Start frontend (http://localhost:3000)
npm run dev:server  # Start backend (http://localhost:5000)
```

### 5. Build for Production
```bash
npm run build
npm start
```

## 🔧 Configuration

### Environment Variables
Configure the following variables in the `.env` file:

```env
# Server configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=./data/finance.db

# JWT secret (change in production!)
JWT_SECRET=your-super-secret-jwt-key

# OpenAI API key (optional, for AI analysis features)
OPENAI_API_KEY=your-openai-api-key

# CORS configuration
CORS_ORIGINS=http://localhost:3000
```

### AI Features Configuration
To enable AI analysis features:
1. Register for an OpenAI account
2. Get an API key
3. Set `OPENAI_API_KEY` in the `.env` file

## 🚀 CI/CD Pipeline

This project includes automated CI/CD pipelines using GitHub Actions:

### Automated Workflows
- **Continuous Integration**: Automatically tests and builds code on every push
- **Security Audits**: Scans for vulnerabilities in dependencies
- **Deployment**: Automatically deploys to production when tests pass

### Workflow Files
- `.github/workflows/ci.yml` - Main CI/CD pipeline
- `.github/workflows/test.yml` - Testing and build verification
- `.github/workflows/deploy.yml` - Production deployment

### Monitoring
- View workflow runs in the **Actions** tab of the GitHub repository
- Each run shows success ✅, failure ❌, or in progress ⏳ status

For detailed CI/CD documentation, see [.github/README.md](.github/README.md)

## 📱 Usage Guide

### 1. Account Registration
First-time users need to register an account. The system will automatically create default categories.

### 2. Adding Transactions
- Add income and expenses in the "Transaction Records" page
- Select corresponding categories and accounts
- Support for adding tags and notes

### 3. Category Management
- Create custom categories in the "Category Management" page
- Set category colors and icons
- View category usage statistics

### 4. Budget Setup
- Set budgets in the "Budget Management" page
- Select categories, amounts, and periods
- Real-time budget execution tracking

### 5. AI Analysis
- View intelligent insights in the "AI Analysis" page
- Click "Re-analyze" to generate new analysis reports
- View personalized recommendations and alerts

## 🛡️ Security

### Data Security
- All data stored in local SQLite database
- Sensitive data encrypted with bcrypt
- Support for data export and backup

### Privacy Protection
- Data not uploaded to external servers
- AI analysis features optional, require user activation
- Support for completely offline usage

## 🔄 Data Import/Export

### Export Data
- Export transaction data in CSV format
- Includes all transaction records and category information

### Import Data
- Import transaction data from CSV files
- Automatically match existing categories or create new ones

## 🐛 Troubleshooting

### Common Issues

1. **Port Conflicts**
   - Ensure ports 3000 and 5000 are not in use
   - Modify port configuration in `.env` file

2. **Database Errors**
   - Check `data` directory permissions
   - Delete `data/finance.db` to reinitialize

3. **AI Features Unavailable**
   - Check if OpenAI API key is correct
   - Confirm network connection is normal
   - Check console error messages

### Viewing Logs
```bash
# View server logs
npm run dev:server

# View frontend logs
npm run dev:client
```

## 🤝 Contributing

Welcome to submit Issues and Pull Requests!

1. Fork the project
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- React - Frontend framework
- Express - Backend framework
- SQLite - Database
- Tailwind CSS - CSS framework
- Recharts - Chart library
- OpenAI - AI services

## 📞 Support

For questions or suggestions, please contact:

- Submit an Issue
- Send email to your-email@example.com

---

**Note**: This is a personal finance management tool. Please adjust configuration according to personal needs. Before using in production, ensure to change default JWT secrets and other security configurations.
