require('dotenv').config();
const express = require('express');
const axios = require('axios');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function sendSlackNotification(success, message) {
    const slackWebhookUrl = process.env.SLACK_WEBHOOK;
    
    if (!slackWebhookUrl) {
        console.log('Slack webhook URL not configured');
        return;
    }
    
    try {
        await axios.post(slackWebhookUrl, {
            text: message,
            attachments: [{
                color: success ? 'good' : 'danger',
                title: success ? '✅ Success' : '❌ Error',
                text: message,
                footer: 'Backend API',
                ts: Math.floor(Date.now() / 1000)
            }]
        });
        console.log('Slack notification sent');
    } catch (error) {
        console.error('Failed to send Slack notification:', error.message);
    }
}

app.get('/run', async (req, res) => {
    const tag = req.query.tag;
    
    if (!tag) {
        return res.status(400).json({ 
            error: 'Missing required parameter: tag' 
        });
    }
    
    const repoLocation = process.env.REPO_LOCATION;
    if (!repoLocation) {
        const error = 'REPO_LOCATION environment variable is not set';
        await sendSlackNotification(false, error);
        return res.status(500).json({ error });
    }
    
    const command = `cd ${repoLocation} && npx playwright test -g "${tag}"`;
    console.log('Running command:', command);
    
    // Run command in background without waiting or checking results
    exec(command);
    
    // Send trigger success notification
    await sendSlackNotification(true, `Trigger test "${tag}" successfully`);
    
    res.json({ 
        message: 'Command triggered successfully',
        tag: tag,
        timestamp: new Date().toISOString()
    });
});

app.post('/run', async (req, res) => {
    const tag = req.body.tag || req.query.tag;
    
    if (!tag) {
        return res.status(400).json({ 
            error: 'Missing required parameter: tag' 
        });
    }
    
    const repoLocation = process.env.REPO_LOCATION;
    if (!repoLocation) {
        const error = 'REPO_LOCATION environment variable is not set';
        await sendSlackNotification(false, error);
        return res.status(500).json({ error });
    }
    
    const command = `cd ${repoLocation} && npx playwright test -g "${tag}"`;
    console.log('Running command:', command);
    
    // Run command in background without waiting or checking results
    exec(command);
    
    // Send trigger success notification
    await sendSlackNotification(true, `Trigger test "${tag}" successfully`);
    
    res.json({ 
        message: 'Command triggered successfully',
        tag: tag,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Test the API at: http://localhost:${PORT}/run?tag=your-tag-here`);
    console.log(`Environment variables:`);
    console.log(`  REPO_LOCATION: ${process.env.REPO_LOCATION || 'Not set'}`);
    console.log(`  SLACK_WEBHOOK: ${process.env.SLACK_WEBHOOK ? 'Configured' : 'Not set'}`);
});