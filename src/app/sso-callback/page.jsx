import { AuthenticateWithRedirectCallback } from '@clerk/nextjs';

export default function SSOCallbackPage() {
  return (
    <AuthenticateWithRedirectCallback
      signInFallbackRedirectUrl="/auth/after-sign-in"
      signUpFallbackRedirectUrl="/auth/after-sign-in"
    />
  );
}
