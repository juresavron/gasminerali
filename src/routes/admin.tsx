import { createFileRoute } from '@tanstack/react-router';
import Admin from '../Admin';
export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({ meta:[{title:'Admin · Gas Minerali'},{name:'robots',content:'noindex, nofollow'}] }),
  component: Admin,
});
