import { AuthenticateWithRedirectCallback } from '@clerk/nextjs';

export default function SSOCallbackPage() {
  return <AuthenticateWithRedirectCallback signInForceRedirectUrl="/auth/after-sign-in" signUpForceRedirectUrl="/auth/after-sign-in" />;
}
