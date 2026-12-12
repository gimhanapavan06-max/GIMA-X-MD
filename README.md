<p align="center"><img src="assets/logo.jpg" width="320" alt="GIMA X MD"></p>

<h1 align="center">GIMA X MD</h1>
WhatsApp bot (Baileys) - multi session, pairing code login, auto reconnect.
Runs on **Termux** and **Railway**.

## Termux
    pkg install git -y
    git clone https://github.com/<you>/GIMA-X-MD && cd GIMA-X-MD
    bash setup.sh
    nano config.js        # ownerNumber = your number
    npm start             # enter your number -> pairing code
No terminal prompt? Open http://localhost:3000 in your phone browser and get the code there.

## Railway
1. Push this repo to GitHub (never push `session`/`sessions`).
2. Railway > New Project > Deploy from GitHub repo (the Dockerfile is detected automatically).
3. Add a **Volume**, mount path `/data`.
4. Variables:
   - `OWNER_NUMBER` = 94771234567
   - `SESSIONS_DIR` = /data/sessions
   - `PAIR_PASSWORD` = any password you choose
5. Settings > Networking > **Generate Domain**, open it, enter your number + password, get the pairing code,
   WhatsApp > Linked devices > Link with phone number.
After that the session is saved on the volume and reconnects automatically after every restart.

Do NOT run the same session on Termux and Railway at once (WhatsApp will kick one of them).

## Linking other numbers
Owner sends `.pair 94771234567` in chat (or uses the web page). They enter the code on their phone.
`.sessions` lists, `.unpair <number>` removes. Linked numbers reconnect automatically.

## YouTube on Railway
YouTube often blocks datacenter IPs. If `.song`/`.video` fail there, export your YouTube cookies
to a `cookies.txt` file in the project root (don't commit it). fb/insta/tiktok are usually fine.

## Add a command
`commands/hello.js`:

    module.exports = { name: 'hello', desc: 'Say hi', category: 'main',
      async run({ reply }) { await reply('Hi!'); } };
