// Spam checks for the contact forms. The matching fields come from
// src/components/SpamCheck.astro.
const MIN_FILL_MS = 3000;

/** Why a submission looks automated, or null when it looks human. */
export function spamReason({ first_name, last_name, message, website, elapsed }) {
  if (website) return 'hidden field filled in';
  // Set by the page's script on submit, so direct posts don't have it
  if (!(Number(elapsed) >= MIN_FILL_MS)) return 'submitted too fast or without the page';
  if (/^\p{L}{20,}$/u.test((message || '').trim())) return 'random letters as the message';
  const [first, last] = [first_name, last_name].map(name => (name || '').trim().toLowerCase());
  if (first && first === last) return 'same first and last name';
  return null;
}
