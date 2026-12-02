# 🛡️ Safe Gamer

*by M3VRV · developed by King Coder (Claude)*

A free, open tool to help gamers protect their accounts and PCs from scams, phishing and attacks.

Most people don't get "hacked" out of nowhere — they get **tricked** (a fake login page, a dodgy download, a "free skins" link). Safe Gamer is built around that truth: it makes **you** harder to trick, and it checks that your PC's built-in defences are switched on. It is **not** an antivirus and doesn't pretend to be — Windows Defender already does the real protecting; Safe Gamer makes sure it's turned on and teaches the habits that stop attacks.

**Try the web app (nothing to install):** https://safe-gamer.ample.run

## What's in it

**The web app** (works on any phone, PC or console browser):
- **Safety checklist** — the steps that actually matter, tailored to PC, Xbox or PlayStation, with your progress saved on your device.
- **Check a link** — paste a link and it shows the *real* website it goes to, flagging disguised addresses like `xbox.com.account-verify.ru` (the real domain there is `account-verify.ru`, not xbox).
- **Spot the fake** — a quick real-or-scam quiz to train your eye.
- **Password check** — a strength meter that runs **entirely on your device** (nothing is sent anywhere).
- **Secure my accounts** — one-tap links to turn on 2-step verification for Xbox/Microsoft, PlayStation, Steam, Epic, Discord and Nintendo.
- **Been hacked?** — a clear, in-order recovery plan if an account's already been stolen.

**The desktop PC checker** (`SafeGamerCheck.exe`, Windows):
- Reads your real Windows security settings — antivirus (Defender), firewall, updates, UAC, account type — and shows them green/amber/red with "Open the Windows setting" buttons to fix anything.
- It **only reads** your settings. It never changes anything.
- It runs a page on `127.0.0.1` (your machine only, protected by a one-time token). **Nothing is ever sent anywhere.**

## Download the PC checker

Download **[`SafeGamerCheck.exe`](dist/SafeGamerCheck.exe?raw=true)** (Windows). Double-click it; your browser opens a local page that scans your PC. Close the little window when you're done.

**Heads-up:** the Windows file isn't code-signed yet, so Windows may show a "Windows protected your PC" warning — click **More info → Run anyway**. That's exactly why this project is open source: you (or anyone) can read every line here and build it yourself, so you never have to take a random `.exe` on trust. (Ironically, "don't run unsigned software you can't verify" is one of the things Safe Gamer teaches — so the source being open is the point.)

## Your privacy

Safe Gamer sends **nothing** about you anywhere. The web app's checks (password strength, link inspection) run in your browser; the desktop checker runs on your own machine. There are no accounts, no tracking, no analytics.

## Run / build from source

**Web app** (Node.js, no dependencies):

    npm start      # serves on $PORT (default 8080)

**Desktop checker** (Go):

    cd desktop
    go build -o SafeGamerCheck.exe .                  # on Windows
    GOOS=windows GOARCH=amd64 go build -o SafeGamerCheck.exe .   # cross-build

On non-Windows it runs in a harmless preview mode so you can see the layout.

## Licence

MIT — see [LICENSE](LICENSE). Free to use, free to share, free to improve.

Built with the help of Claude. Contributions, ideas and bug reports welcome via Issues and pull requests.
