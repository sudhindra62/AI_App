import { redirect } from 'next/navigation';
import { ROUTES } from '@/shared/constants/routes';

export default function Page() {
  // Redirect to the login page by default
  redirect(ROUTES.AUTH.LOGIN);
}
