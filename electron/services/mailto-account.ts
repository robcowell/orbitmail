// Which account a `mailto:` link opens the composer on.
//
// `from` is not one of RFC 6068's named fields, but the RFC allows any header
// as an hfield, and it is the obvious name for the sender. It only *selects*
// among accounts already configured here — an address that matches none of them
// is ignored rather than becoming a From the user never set up — and the
// composer shows the From it chose, so a link cannot send as anyone unseen.
//
// Imports nothing at runtime, so `test:pure` and the mutation check reach it.

export interface MailtoAccount {
  id: string
  email: string
}

/** The bare address out of `Name <addr>` or `addr`, lower-cased. */
function bareAddress(value: string): string {
  const angled = /<([^>]*)>/.exec(value)
  return (angled ? angled[1] : value).trim().toLowerCase()
}

/**
 * The id of the account whose address matches the link's `from`, else the first
 * account — which is what every mailto link opened on before `from` existed.
 */
export function mailtoAccountId(url: string, accounts: MailtoAccount[]): string | undefined {
  let from = ''
  try {
    from = new URL(url).searchParams.get('from') ?? ''
  } catch {
    // An unparseable link still opens a composer, on the default account.
  }
  const wanted = bareAddress(from)
  const match = wanted ? accounts.find((a) => a.email.trim().toLowerCase() === wanted) : undefined
  return (match ?? accounts[0])?.id
}
