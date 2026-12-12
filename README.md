# Is 285 Closed or Nah

One question, one answer: is I-285 around Atlanta closed right now?
YES (red) = all lanes blocked somewhere. KINDA (yellow) = any lane closed. NAH (green) = all clear.

## Setup on GitHub
1. Create a repo and upload everything in this folder (keep the .github folder).
2. Get a free developer key at https://511ga.org/developers/doc
3. Repo Settings > Secrets and variables > Actions > New secret, named GA511_KEY.
4. Settings > Pages: deploy from the main branch, root folder.
5. Actions tab > "Update 285 status" > Run workflow. After that it runs every 5 minutes.

## Banner ads
Edit the ADS list near the bottom of index.html. Each ad has a name, line, link, colors, and optional images
(img = 1456x180 desktop, imgM = 640x100 phone). Put image files in the repo and set img to the file name.

## Click counts (GoatCounter)
1. Sign up at https://www.goatcounter.com/signup and pick a code (example: is285).
2. In index.html set GOATCOUNTER='is285' (your code).
3. In your GoatCounter dashboard, ad-view-... rows are times shown and ad-click-... rows are clicks.
