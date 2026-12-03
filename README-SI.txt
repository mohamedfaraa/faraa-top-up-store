FARAA TOP UP STORE — FREE STARTER

1. Supabase → SQL Editor → New query. Paste schema.sql into SQL Editor. Replace YOUR_ADMIN_EMAIL_HERE with your exact admin email, then Run.
2. Supabase → Project Settings → API. Copy Project URL and anon/public key.
3. Put those two values in config.js. NEVER use the service_role/secret key in the website.
4. Supabase → Authentication → Users → Add user. Create your private admin email/password.
5. Upload all files to a GitHub repository and connect that repository to Netlify for free hosting.
6. Test an order and the admin login before sharing the website.

Payment notes:
- The Binance address shown is the TRC20 address you supplied. Verify it in your Binance app before publishing.
- Bank details are not displayed yet. Add only bank details you explicitly want public.
- Payments are NOT automatically verified. Admin must manually check the Binance/bank transfer.
- This starter does not yet support receipt image upload or automatic game delivery.
- Keep database passwords, OTPs, and Supabase secret/service_role keys private.