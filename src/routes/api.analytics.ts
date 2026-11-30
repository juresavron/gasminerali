import { createFileRoute } from '@tanstack/react-router';
import { handleTrafficRequest } from '../lib/traffic';
export const Route = createFileRoute('/api/analytics')({ server: { handlers: { POST: ({ request }) => handleTrafficRequest(request) } } });
