const axios = require('axios');

class CRMService {
    constructor(apiUrl, apiKey) {
        this.apiUrl = apiUrl || 'https://api.mock-crm.com/v1';
        this.apiKey = apiKey || 'mock-api-key';
        this.mockMode = false;

        if (this.apiUrl.includes('mock-crm')) {
            console.log('[CRM] *** MOCK MODE ACTIVE ***');
            this.mockMode = true;
        } else {
            this.client = axios.create({
                baseURL: this.apiUrl,
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
        }
    }

    async contactExists(email) {
        if (this.mockMode) {
            if (email === 'existing.client@bigcorp.com') return true;
            return false;
        }
        try {
            const response = await this.client.get(`/contacts`, { params: { email } });
            return response.data && response.data.length > 0;
        } catch (error) {
            if (error.response && error.response.status === 404) return false;
            throw error;
        }
    }

    async createContact(contactData) {
        if (this.mockMode) {
            return { id: 'mock-id-' + Date.now(), ...contactData };
        }
        try {
            const response = await this.client.post('/contacts', contactData);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = CRMService;
