export function createAuthDirectory(env) {
  if (!env.SUPABASE_SECRET_KEY || !env.SUPABASE_URL) return null;
  const endpoint = new URL('/auth/v1/admin/users', env.SUPABASE_URL);
  return async function ensureIdentity(run, account, { verifiedEmail = false } = {}) {
    const { rows } = await run('SELECT raw_app_meta_data FROM auth.users WHERE lower(email)=?', [account.email]);
    if (rows.length) {
      if (rows.length === 1 && rows[0].raw_app_meta_data?.daymark_account_id === account.id) return;
      throw Object.assign(new Error('This email is already reserved in Supabase Auth.'), { status: 409 });
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        email: account.email,
        email_confirm: verifiedEmail,
        user_metadata: { display_name: account.display_name },
        app_metadata: { daymark_account_id: account.id },
      }),
    });
    if (!response.ok) throw Object.assign(new Error('Supabase Auth could not register this identity. Try again.'), { status: 503 });
  };
}
