# Simple Backend API

A simple Express.js API server that triggers Playwright tests and sends Slack notifications.

## Features

- Trigger Playwright tests via REST API
- Run tests in background without blocking
- Send Slack notifications when tests are triggered
- Support both GET and POST requests

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- PM2 (for production deployment)
- Playwright installed in your test repository

## Installation

1. Clone the repository and install dependencies:

```bash
cd simple-backend
npm install
```

2. Install PM2 globally (for production):

```bash
npm install -g pm2
```

## Configuration

1. Create a `.env` file from the example:

```bash
cp .env.example .env
```

2. Edit `.env` and set your environment variables:

```env
# Path to your Playwright test repository
REPO_LOCATION=/path/to/your/test/repository

# Slack webhook URL for notifications
SLACK_WEBHOOK=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

## Running the Server

### Development Mode

```bash
npm start
```

### Production Mode with PM2

1. Start the server with PM2:

```bash
pm2 start index.js --name simple-backend-api
```

2. Save PM2 configuration:

```bash
pm2 save
pm2 startup
```

3. Other useful PM2 commands:

```bash
# View logs
pm2 logs simple-backend-api

# Monitor the application
pm2 monit

# Restart the application
pm2 restart simple-backend-api

# Stop the application
pm2 stop simple-backend-api

# Delete from PM2
pm2 delete simple-backend-api

# View status
pm2 status
```

### Using PM2 with Ecosystem File (Recommended)

1. Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'simple-backend-api',
    script: './index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

2. Start with ecosystem file:

```bash
pm2 start ecosystem.config.js
```

## API Usage

### Trigger a Test

**GET Request:**
```bash
curl http://localhost:3000/run?tag=test-name
```

**POST Request:**
```bash
curl -X POST http://localhost:3000/run \
  -H "Content-Type: application/json" \
  -d '{"tag":"test-name"}'
```

### Response

Success response:
```json
{
  "message": "Command triggered successfully",
  "tag": "test-name",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

Error response:
```json
{
  "error": "Missing required parameter: tag"
}
```

## Nginx Configuration

### Quick Setup

1. **Copy nginx configuration file to nginx directory:**

```bash
# For HTTPS (recommended for production)
sudo cp nginx/simple-backend.conf /etc/nginx/sites-available/simple-backend

# For HTTP only (development/testing)
sudo cp nginx/simple-backend-http-only.conf /etc/nginx/sites-available/simple-backend
```

2. **Edit the configuration file:**

```bash
sudo nano /etc/nginx/sites-available/simple-backend
```

Replace `your-domain.com` with your actual domain name.

3. **Enable the site:**

```bash
sudo ln -s /etc/nginx/sites-available/simple-backend /etc/nginx/sites-enabled/
```

4. **Test nginx configuration:**

```bash
sudo nginx -t
```

5. **Reload nginx:**

```bash
sudo systemctl reload nginx
```

### SSL Setup with Let's Encrypt

For HTTPS, install SSL certificates:

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal (Certbot sets this up automatically, but you can test it)
sudo certbot renew --dry-run
```

### Configuration Files

- **`nginx/simple-backend.conf`** - Full production configuration with HTTPS, security headers, and rate limiting
- **`nginx/simple-backend-http-only.conf`** - Simplified HTTP-only configuration for development

### Features Included

- ✅ HTTPS redirect and SSL configuration
- ✅ Security headers (X-Frame-Options, HSTS, etc.)
- ✅ Rate limiting (10 requests/second per IP)
- ✅ Proper proxy headers for Express.js
- ✅ Health check endpoint support
- ✅ Access and error logging
- ✅ Hidden files protection

## Server Deployment Tips

1. **Use PM2 for process management** (see PM2 section above)
2. **Configure firewall** to only allow ports 80, 443, and SSH
3. **Set up log rotation** for both PM2 and nginx logs
4. **Monitor server health** with PM2 or monitoring tools
5. **Keep system updated** with security patches

## Troubleshooting

1. **Server not starting:**
   - Check if port 3000 is already in use
   - Verify environment variables are set correctly
   - Check PM2 logs: `pm2 logs simple-backend-api`

2. **Tests not running:**
   - Verify REPO_LOCATION path is correct
   - Ensure Playwright is installed in the test repository
   - Check if the test name/tag exists

3. **Slack notifications not working:**
   - Verify SLACK_WEBHOOK URL is correct
   - Check network connectivity to Slack

## License

ISC