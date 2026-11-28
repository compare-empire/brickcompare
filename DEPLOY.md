# Setting up BrickCompare (owner steps, about 10 minutes, nothing paid)

1. GitHub: create the empty repository `compare-empire/brickcompare` (public, like the sister sites) and give Claude
   access to it. Claude then pushes `main` and a `preview` branch.
2. Vercel (the team the other sites use): Add New, then Project, then import `compare-empire/brickcompare`, and name the
   project **brickcompare** so its address is brickcompare.vercel.app. Framework is Next.js, with no changes to the build
   settings.
   - Environment variable (Production and Preview): `NEXT_PUBLIC_SITE_URL` = `https://brickcompare.vercel.app` (change
     it to `https://brickcompare.app` once the domain is bought).
   - Turn on Web Analytics (free, on the existing plan).
3. GitHub repository variables (Settings, then Secrets and variables, then Actions, then Variables): `RELEASES` = `off`
   (it becomes `on` after the preview passes), and `SITE_URL` = `https://brickcompare.vercel.app`.
4. Optional: an Amazon AU tracking id `brickcompare-22` in the existing Associates account. Until then the AU rows use
   `compareempire-22`.
5. Domain: brickcompare.app, about US$14 to US$20 a year at checkout. Only with your written yes.

No secret is needed: the site has no database, no mail key and no eBay keyset.
