const GENERIC_DOMAINS = new Set([
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'aol.com',
    'icloud.com',
    'protonmail.com',
    'mail.com',
    'zoho.com',
    'yandex.com'
]);

function isCorporateEmail(email) {
    if (!email || !email.includes('@')) return false;
    const domain = email.split('@')[1].toLowerCase();
    return !GENERIC_DOMAINS.has(domain);
}

function inferNameFromEmail(email) {
    if (!email) return '';
    const localPart = email.split('@')[0];
    const parts = localPart.split(/[._-]/);
    const name = parts
        .filter(part => part.length > 0)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
    return name.replace(/[0-9]/g, '').trim();
}

module.exports = {
    isCorporateEmail,
    inferNameFromEmail
};
