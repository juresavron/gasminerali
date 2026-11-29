import { createFileRoute } from '@tanstack/react-router'
import { handleInquiryRequest } from '../lib/inquiries'

export const Route = createFileRoute('/api/inquiries')({
  server: { handlers: { POST: ({ request }) => handleInquiryRequest(request) } },
})
