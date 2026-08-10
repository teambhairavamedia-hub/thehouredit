import { auth, currentUser } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';

function getAdminEmails() {
  const env = process.env.ADMIN_EMAILS || 'admin@thehouredit.com,thehouredit.office@gmail.com';
  return env
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getOptionalUser() {
  try {
    const user = await currentUser();
    return user;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const { userId } = await auth();
  if (!userId) {
    redirect('/?auth=true');
  }
  const user = await currentUser();
  if (!user) {
    redirect('/?auth=true');
  }
  return user;
}

export async function isAdmin() {
  const user = await getOptionalUser();
  if (!user) return false;

  const emails = [
    ...(user.emailAddresses || []).map((e) => e.emailAddress),
    user.primaryEmailAddress?.emailAddress,
  ]
    .filter(Boolean)
    .map((e) => e.trim().toLowerCase());

  const adminEmails = getAdminEmails();

  return emails.some((email) => adminEmails.includes(email));
}

export async function requireAdmin() {
  const isUserAdmin = await isAdmin();
  if (!isUserAdmin) {
    notFound();
  }
  return await currentUser();
}
