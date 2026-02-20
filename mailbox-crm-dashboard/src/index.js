require('dotenv').config();
const fs = require('fs');
const path = require('path');
const EmailService = require('./email-service');
const CRMService = require('./crm-service');
const { isCorporateEmail, inferNameFromEmail } = require('./utils');

const HISTORY_FILE = path.join(__dirname, '../data/history.json');

// Ensure history file exists
if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([]));
}

function addToHistory(entry) {
    const history = JSON.parse(fs.readFileSync(HISTORY_FILE));
    // Add timestamp
    entry.timestamp = new Date().toISOString();
    // Add to beginning
    history.unshift(entry);
    // Keep only last 100 entries
    if (history.length > 100) history.pop();
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

const IMAP_CONFIG = {
    imap: {
        user: process.env.EMAIL_USER || 'user@example.com',
        password: process.env.EMAIL_PASSWORD || 'password',
        host: process.env.EMAIL_HOST || 'imap.example.com',
        port: 993,
        tls: true
    }
};

const CRM_API_URL = process.env.CRM_API_URL;
const CRM_API_KEY = process.env.CRM_API_KEY;

async function runCycle() {
    console.log('--- Starting Cycle ---');
    const emailService = new EmailService(IMAP_CONFIG);
    const crmService = new CRMService(CRM_API_URL, CRM_API_KEY);

    try {
        await emailService.connect();
        const emails = await emailService.getUnreadEmails();

        for (const email of emails) {
            const senders = email.from || [];
            for (const sender of senders) {
                const emailAddress = sender.address;
                const name = sender.name || inferNameFromEmail(emailAddress);

                let status = 'processed';
                let details = '';

                if (!isCorporateEmail(emailAddress)) {
                    status = 'skipped_generic';
                    details = 'Generic Domain';
                } else {
                    const exists = await crmService.contactExists(emailAddress);
                    if (exists) {
                        status = 'skipped_existing';
                        details = 'Already in CRM';
                    } else {
                        await crmService.createContact({
                            email: emailAddress,
                            firstName: name.split(' ')[0],
                            lastName: name.split(' ').slice(1).join(' '),
                            domain: emailAddress.split('@')[1],
                            source: 'Email Automation'
                        });
                        status = 'created';
                        details = 'New Contact Created';
                    }
                }

                addToHistory({
                    type: status,
                    email: emailAddress,
                    name: name,
                    details: details,
                    subject: email.subject
                });
                console.log(`[${status}] ${emailAddress}`);
            }
            await emailService.markAsRead(email.uid);
        }
    } catch (error) {
        console.error('Cycle Error:', error);
    } finally {
        await emailService.disconnect();
    }
}

// Run every 10 seconds for demo purposes
console.log('Starting Dashboard Backend Service...');
setInterval(runCycle, 10000);
runCycle(); // Initial run
