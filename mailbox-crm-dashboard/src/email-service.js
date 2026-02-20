const imaps = require('imap-simple');
const simpleParser = require('mailparser').simpleParser;

class EmailService {
    constructor(config) {
        this.config = config;
        this.connection = null;
        this.mockMode = false;
    }

    async connect() {
        if (this.config.imap.host === 'imap.example.com') {
            console.log('[Email] *** MOCK MODE ACTIVE ***');
            this.mockMode = true;
            return;
        }
        try {
            this.connection = await imaps.connect(this.config);
            await this.connection.openBox('INBOX');
        } catch (error) {
            console.error('[Email] Connection error:', error);
            throw error;
        }
    }

    async disconnect() {
        if (this.mockMode) return;
        if (this.connection) this.connection.end();
    }

    async getUnreadEmails() {
        if (this.mockMode) {
            // Return random mock emails for demo purposes
            const domains = ['tech-corp.com', 'startup.io', 'gmail.com', 'yahoo.com', 'enterprise.net'];
            const names = ['Alice', 'Bob', 'Charlie', 'David', 'Eve'];

            const randomEmail = () => {
                const domain = domains[Math.floor(Math.random() * domains.length)];
                const name = names[Math.floor(Math.random() * names.length)];
                return {
                    uid: Math.floor(Math.random() * 10000),
                    from: [{ address: `${name.toLowerCase()}@${domain}`, name: name }],
                    subject: 'Inquiry #' + Math.floor(Math.random() * 100),
                    date: new Date(),
                    raw: {}
                };
            };

            // 50% chance to return an email
            return Math.random() > 0.5 ? [randomEmail()] : [];
        }

        if (!this.connection) throw new Error('Not connected');

        const searchCriteria = ['UNSEEN'];
        const fetchOptions = { bodies: ['HEADER', 'TEXT', ''], markSeen: false };
        const messages = await this.connection.search(searchCriteria, fetchOptions);

        const parsedEmails = [];
        for (const item of messages) {
            const all = item.parts.find(part => part.which === '');
            const parsed = await simpleParser(all.body);
            parsedEmails.push({
                uid: item.attributes.uid,
                from: parsed.from.value,
                subject: parsed.subject,
                date: parsed.date,
                raw: parsed
            });
        }
        return parsedEmails;
    }

    async markAsRead(uid) {
        if (this.mockMode) return;
        if (!this.connection) return;
        try {
            await this.connection.addFlags(uid, '\\Seen');
        } catch (error) {
            console.error(error);
        }
    }
}

module.exports = EmailService;
