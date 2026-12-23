# Elite Drive Motors

Car website and admin dashboard. Built with Next.js, Supabase and Tailwind CSS.

## 1. Run it on your computer

You need Node.js LTS (version 20.9 or newer) from https://nodejs.org.

1. Unzip this folder and open it in VS Code. You don't need the project you made with `create-next-app`; this one replaces it.
2. Open **Terminal > New Terminal** and run:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000 for the site and http://localhost:3000/admin for the dashboard.

You are now in **demo mode**: sample cars, no login, and changes disappear when you restart. The dashboard only opens without a login on your own computer.

To stop the app, click the terminal and press `Ctrl + C`.

## 2. Connect Supabase (cars, photos, login)

1. Create a new project at https://supabase.com. Choose a region close to your buyers.
2. Open **SQL Editor > New query**. Paste everything from `supabase/setup.sql` and press **Run**. Then do the same with `supabase/update-2.sql`. Run each file once.
3. Open **Authentication > Users > Add user**. Enter your email and a strong password, and confirm the user automatically.
4. Back in the SQL Editor, paste `supabase/make-admin.sql`, change the email to yours and run it. It should return one row.
5. In the Authentication settings, turn off new sign-ups. Buyers don't need accounts.
6. Copy `.env.example` and name the copy `.env.local`. Fill in:
   - `SUPABASE_URL`: your project URL
   - `SUPABASE_PUBLISHABLE_KEY`: the **publishable** key from the API keys page
7. Restart the app (`Ctrl + C`, then `npm run dev`) and log in at http://localhost:3000/admin.

The sample cars disappear once Supabase is connected. Add your own from the dashboard.

Never use the Supabase **secret** key here, and never share it or `.env.local` with anyone.

### Forgot password

1. In **Authentication > URL Configuration**, add these to the redirect URLs:
   - `http://localhost:3000/admin/auth/callback`
   - `https://yourdomain.com/admin/auth/callback` (your real address)
2. Supabase's built-in email is only meant for testing. It may only deliver to members of your Supabase team, and only a few emails an hour. Before launch, add your own email sender under the Authentication email (SMTP) settings.
3. The admin login must use an email address you can open.

You can always change your password from **Settings** in the dashboard while you're logged in.

## 3. Save the code to GitHub

Create an empty **private** repository on GitHub, then run (with your own address):

```bash
git init
git add .
git commit -m "First version"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/elite-drive-motors.git
git push -u origin main
```

`.env.local` is left out automatically, so your settings stay private.

## 4. Put it online with Hostinger

1. In Hostinger, add a website and choose **Node.js web app**.
2. Import the GitHub repository. Hostinger should detect Next.js. If it asks: build command `npm run build`, start command `npm start`.
3. Add these environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `SITE_URL`, your real address with no slash at the end, e.g. `https://yourdomain.com`
4. Deploy, then open the site and log in at `/admin`.

After that, each `git push` can update the live site.

## How views and Boost work

- **Views** are real. A car gets one view per person per day, after 2 seconds on its page. Your own visits don't count while you're logged in, and neither do search engines.
- **Boost** puts a car first in the lists with a "Featured" label for 7 days, then stops by itself. You can stop it early.

## Where to change things

| To change | Open |
| --- | --- |
| Cars, boost, phone numbers, address, hours, promise, logo | The admin dashboard |
| Privacy page text | `app/(site)/privacy/page.tsx` |
| Colours | `app/globals.css`, at the top |
| Home page text | `app/(site)/page.tsx` and `components/Hero.tsx` |
| Seconds per slide | `SECONDS` in `components/Hero.tsx` |
| Makes and price steps in the search | `lib/types.ts` |
