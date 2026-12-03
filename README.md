# FARAA TOP UP — Premium Edition

## Included
- Premium responsive black & champagne-gold storefront
- Supabase email registration/login and password reset email
- Customer order history
- Authenticated checkout with package pricing, payment selection and private receipt upload
- Admin-only order review, receipt viewing, game/package management and payment settings
- Binance USDT TRC20 and bank transfer payment instructions (configured by admin)
- Private payment receipt storage bucket

## Setup

1. In Supabase, open **Project Settings → API**. Copy the Project URL (do not add `/rest/v1/`) and the **publishable/anon** key. Never use a `service_role` or secret key in browser code.
2. Edit `config.js` and replace the two placeholders.
3. In Supabase SQL Editor, back up your existing `orders` table, then run `schema.sql`. The script adds columns and tables while keeping existing orders. Review any old RLS policies and remove broad policies that are no longer needed.
4. Register your admin email once using `login.html` (or create the user in Supabase Auth).
5. In SQL Editor, run the admin promotion statement at the bottom of `schema.sql` after replacing the email with the exact admin email. Do not make customers admins.
6. Deploy all files to the same GitHub Pages/static-hosting folder.
7. Sign in at `admin.html`. Add package prices and enter bank details / TRC20 address under Payment settings.

## Checkout flow
Customers must create an account or log in before checkout. They choose an active game and package, select Binance TRC20 or bank transfer, attach a receipt, and submit a Pending order. The package price is read from the database, not typed by the customer. Admin verifies the payment and updates the order status.

## Security
- Use only the Supabase publishable/anon key in `config.js`.
- RLS is required. Do not disable RLS.
- Keep receipts in the private `payment-receipts` bucket.
- Never share admin passwords, service-role keys or secret keys.
