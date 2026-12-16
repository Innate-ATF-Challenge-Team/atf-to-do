import { FirebaseError } from "firebase/app";

const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "An account with this email already exists.",
  // Returned for both an unknown email and a wrong password, so we can't
  // (and shouldn't) say which one it was.
  "auth/invalid-credential": "Incorrect email or password.",
  // Older codes for the same case, still returned when email-enumeration
  // protection is off (as in the local emulator).
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-password": "Email and password are required.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Can't reach the server. Check your connection and try again.",
};

/** Checks the form before any request is made. Returns an error message or null. */
export function validateCredentials(email: string, password: string): string | null {
  if (!email.trim() || !password) return "Email and password are required.";
  return null;
}

/** Turns a Firebase Auth error into a message a user can act on. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError && MESSAGES[error.code]) return MESSAGES[error.code];
  return "Something went wrong. Please try again.";
}
