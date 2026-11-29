import { createFileRoute } from '@tanstack/react-router';
import { handleNewsletterRequest } from '../lib/newsletter';
export const Route = createFileRoute('/api/newsletter/unsubscribe')({ server: { handlers: { POST: ({ request }) => handleNewsletterRequest(request, 'unsubscribe') } } });
