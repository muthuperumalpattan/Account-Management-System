import serverless from 'serverless-http';
import app from '../../server/app.js';

export const handler = serverless(app, {
    request(request, event) {
        const contentType = event.headers?.['content-type']
            || event.headers?.['Content-Type']
            || '';

        if (!event.body || !contentType.includes('application/json')) return;

        try {
            const rawBody = event.isBase64Encoded
                ? Buffer.from(event.body, 'base64').toString('utf8')
                : event.body;
            request.body = JSON.parse(rawBody);
        } catch (err) {
            console.error('Failed to parse JSON body:', err);
        }
    },
});
