/* Safe Gamer data: the checklist, the quiz, and account-safety links.
 * Plain English, aimed at everyday players. Platforms: pc, xbox, playstation, all. */
window.SG_DATA = (function () {
  "use strict";

  // Each checklist item: id, what to do, why it matters, platforms it applies to, and a help link.
  const CHECKLIST = [
    { id: "2fa", platforms: ["all"], title: "Turn on 2-step verification on every account",
      why: "This is the single biggest thing you can do. Even if someone steals your password, they still can't get in without the code on your phone. Most accounts get stolen because 2FA was off.",
      link: "https://support.microsoft.com/account-billing/how-to-use-two-step-verification-with-your-microsoft-account-c7910146-672f-01e9-50a0-93b4585e7eb4", linkText: "How to turn on 2FA" },
    { id: "pwmgr", platforms: ["all"], title: "Use a password manager and a different password everywhere",
      why: "If you reuse one password and any site leaks it, attackers try it on your game and email accounts too. A password manager makes a strong, different one for each, so you only remember one.",
      link: "https://bitwarden.com/", linkText: "A free password manager (Bitwarden)" },
    { id: "email", platforms: ["all"], title: "Protect the email account your games are tied to",
      why: "Your email is the master key: whoever controls it can reset every other password. Give it a strong unique password and 2FA before anything else.",
      link: "", linkText: "" },
    { id: "defender", platforms: ["pc"], title: "Keep Windows Defender (or an antivirus) switched on",
      why: "Windows has a real antivirus built in. The danger is people turn it off to run a 'cheat' or a cracked game. Leave it on, always.",
      link: "https://support.microsoft.com/windows/stay-protected-with-windows-security-2ae0363d-0ada-c064-8b56-6a39afb6a963", linkText: "Windows Security help" },
    { id: "firewall", platforms: ["pc"], title: "Keep the Windows firewall on",
      why: "The firewall blocks unwanted connections reaching your PC. It's on by default — just don't turn it off, and be careful what you 'allow through'.",
      link: "", linkText: "" },
    { id: "updates", platforms: ["pc", "xbox", "playstation"], title: "Install updates (Windows, console, games, drivers)",
      why: "Most updates are security patches that close holes attackers use. Turning on automatic updates means you're protected without thinking about it.",
      link: "", linkText: "" },
    { id: "downloads", platforms: ["pc"], title: "Only install games and mods from trusted places",
      why: "Pirated games, 'free' cheats, key generators and random mod menus are the #1 way PCs get infected. If it's free and sounds too good, treat it as malware.",
      link: "", linkText: "" },
    { id: "links", platforms: ["all"], title: "Never log in through a link someone sent you",
      why: "Fake login pages are how most accounts are stolen. If you get a message about your account, go to the official app or website yourself and log in there.",
      link: "", linkText: "" },
    { id: "freestuff", platforms: ["all"], title: "Treat 'free skins / gift cards / Nitro' as a scam",
      why: "These are bait to steal your login or payment details. Real giveaways never ask for your password or make you log in on another site.",
      link: "", linkText: "" },
    { id: "ip", platforms: ["all"], title: "Don't share your IP, and consider a VPN for online play",
      why: "In some games other players can get your IP and use it to knock you offline (a DDoS). A VPN hides your real IP. Never share it in chat.",
      link: "", linkText: "" },
    { id: "backup", platforms: ["pc"], title: "Back up anything you'd hate to lose",
      why: "If the worst happens (ransomware, a dead drive), a backup means you lose nothing. Copy important files to a second drive or cloud.",
      link: "", linkText: "" },
    { id: "sessions", platforms: ["all"], title: "Check your account's sign-in activity now and then",
      why: "Most platforms show where you're logged in. If you see a sign-in you don't recognise, sign out everywhere and change your password.",
      link: "", linkText: "" },
  ];

  // Account-safety quick links by platform.
  const ACCOUNTS = [
    { name: "Microsoft / Xbox", twofa: "https://account.microsoft.com/security",
      note: "Turn on 2-step verification, add a recovery email and phone, and check recent sign-in activity." },
    { name: "PlayStation", twofa: "https://www.playstation.com/support/account/secure-account-2-step-verification/",
      note: "Set up 2-Step Verification in Account Settings > Security." },
    { name: "Steam", twofa: "https://help.steampowered.com/en/faqs/view/06B0-26E6-2CF8-254C",
      note: "Use Steam Guard Mobile Authenticator — it also protects trades and sign-ins." },
    { name: "Epic Games", twofa: "https://www.epicgames.com/help/en-US/c-Category_EpicAccounts/c-AccountSecurity",
      note: "Enable 2FA in Account > Password & Security. You often get a reward for it." },
    { name: "Discord", twofa: "https://support.discord.com/hc/en-us/articles/219576828",
      note: "Enable 2FA under User Settings > My Account. Discord is a common target for token-stealing links." },
    { name: "Nintendo", twofa: "https://en-americas-support.nintendo.com/app/answers/detail/a_id/27496",
      note: "Turn on 2-Step Verification for your Nintendo Account." },
  ];

  // Spot-the-fake quiz. Each: a URL or scenario, whether it's safe, and the lesson.
  const QUIZ = [
    { text: "steamcommunity.com", safe: true,
      explain: "This is the real Steam domain. 'steamcommunity.com' spelled correctly is genuine." },
    { text: "steamcommunlty.com", safe: false,
      explain: "Look closely: 'communlty' with an L instead of an i. A classic typo-squat. Always read the domain letter by letter." },
    { text: "xbox.com.account-verify.ru", safe: false,
      explain: "The REAL domain is the bit right before the final slash — here that's 'account-verify.ru', not xbox.com. Everything before it is just decoration to fool you." },
    { text: "account.microsoft.com", safe: true,
      explain: "Genuine Microsoft account page. The real domain ends in 'microsoft.com'." },
    { text: "free-robux-generator.net", safe: false,
      explain: "No such thing as a free currency generator. These exist only to steal logins or push malware." },
    { text: "discord.gg/xZ9k (from a stranger: 'free Nitro, just log in')", safe: false,
      explain: "'Free Nitro, log in here' is one of the most common Discord scams. Real Nitro is never handed out by DMs that make you log in on another site." },
    { text: "epicgames.com", safe: true,
      explain: "The genuine Epic Games domain." },
    { text: "rockstargames-support.com", safe: false,
      explain: "Rockstar's real support is on rockstargames.com. A separate '-support' domain is a red flag — scammers add official-sounding words." },
    { text: "https://login.microsoftonline.com", safe: true,
      explain: "This is Microsoft's real sign-in domain. The https and the correct 'microsoftonline.com' are genuine." },
    { text: "microsoft-account.secure-login.net", safe: false,
      explain: "The real site is 'secure-login.net', not Microsoft. Official-sounding words at the front are decoration — read the end." },
    { text: "roblox.com", safe: true,
      explain: "The genuine Roblox domain." },
    { text: "xbox-livegift.com/claim?code=FREE", safe: false,
      explain: "'Free gift, claim with your login' is pure bait. Xbox gifts never arrive on a random lookalike domain." },
  ];

  // What to do right now if an account has been stolen. Ordered steps.
  const RECOVER = [
    { title: "Use a device you trust", detail: "Do this on a phone or PC you're sure is clean — not the one that might be infected." },
    { title: "Lock down your email first", detail: "If your email might be compromised, change its password and turn on 2FA before anything else. Email is the master key to every other account." },
    { title: "Change the stolen account's password", detail: "Set a new, strong, unique password. If you can't log in, use the platform's official 'recover my account' / 'forgot password' page." },
    { title: "Turn on 2-step verification", detail: "If it was off, that's how they got in. Switch it on so a stolen password alone can't be used again." },
    { title: "Sign out everywhere", detail: "Use the account's 'sign out all devices' option to kick the attacker off any sessions they still have." },
    { title: "Check what they changed", detail: "Look for added recovery emails/phones, forwarding rules, or connected apps you don't recognise, and remove them." },
    { title: "Check for charges", detail: "Look over recent purchases and saved payment methods. Contact the platform (and your bank if needed) about anything you didn't do." },
    { title: "Scan your PC", detail: "Run a full scan with Windows Defender in case an info-stealer grabbed your login. Change passwords again afterwards if it finds something." },
    { title: "Warn your friends", detail: "Attackers often message your contacts with scams from your account. Let people know so they don't fall for it." },
    { title: "Report it", detail: "Use the platform's report tool, and in the UK you can report fraud to Action Fraud (actionfraud.police.uk)." },
  ];

  // Reporting an attack or scam. Pick what happened, and it points to the right official channel.
  // UK-focused (Report Fraud replaced Action Fraud on 4 Dec 2025). Nothing here is sent anywhere.
  const REPORT_SITUATIONS = [
    { id: "message", label: "A scam message or fake offer", channels: ["platform", "reportfraud", "ncsc"],
      note: "Don't reply or click anything. Screenshot it first (evidence), then report and block them." },
    { id: "phish", label: "A fake login or phishing link", channels: ["platform", "reportfraud", "ncsc"],
      note: "If you typed your password into it, change that password now and turn on 2FA before anything else." },
    { id: "account", label: "My account was hacked or stolen", channels: ["platform", "reportfraud"],
      note: "Use the platform's official 'recover my account' page first, then report it." },
    { id: "money", label: "Money or payment details were taken", channels: ["bank159", "reportfraud"],
      note: "Contact your bank immediately — the sooner you call, the better the chance of stopping it." },
    { id: "threats", label: "Threats, harassment or blackmail", channels: ["police", "platform"],
      note: "If you or someone else is in danger right now, call 999. Keep the messages as evidence — don't delete them." },
    { id: "ddos", label: "Knocked offline / 'I've got your IP' threats", channels: ["platform", "reportfraud", "isp"],
      note: "They almost certainly can't really target you (attacks come from botnets, and any 'IP' is usually a VPN). Report it and tell your internet provider." },
    { id: "child", label: "A child is being targeted or groomed", channels: ["ceop", "police"],
      note: "Report it to CEOP. If a child is in immediate danger, call 999 right away." },
  ];

  const REPORT_CHANNELS = {
    reportfraud: { name: "Report Fraud (police)", who: "England, Wales & NI", action: "Report online or call 0300 123 2040", url: "https://www.reportfraud.police.uk/",
      detail: "The UK's national fraud & cybercrime reporting centre (this replaced Action Fraud in December 2025). You'll get a crime reference number. In Scotland, call Police Scotland on 101 instead." },
    bank159: { name: "Your bank — dial 159", who: "If money or card details are involved", action: "Dial 159", url: "https://stopscamsuk.org.uk/159",
      detail: "“Stop, hang up, call 159” connects you safely to your own bank's fraud line. Do this straight away if you've paid a scammer or shared card details." },
    platform: { name: "The platform's own report tool", who: "Steam, Xbox, PlayStation, Discord, etc.", action: "Use the in-app Report / Block button", url: "",
      detail: "Report the message or profile using the app or site's own Report button, then block them. This is what gets scammers banned, and it's often the fastest result." },
    ncsc: { name: "Report the scam itself", who: "Scam emails, texts & websites", action: "Forward emails to report@phishing.gov.uk · forward texts to 7726", url: "https://www.ncsc.gov.uk/collection/phishing-scams/report-scam-website",
      detail: "Forward scam emails to report@phishing.gov.uk and scam texts to 7726 (free). You can report scam websites to the NCSC too — they get fakes taken down." },
    police: { name: "The police", who: "Threats, harassment or danger", action: "999 emergency · 101 non-emergency", url: "",
      detail: "Call 999 if you or someone else is in immediate danger. Use 101 for non-emergencies, or report online to your local force." },
    ceop: { name: "CEOP (child safety)", who: "A child being targeted or groomed", action: "Report to CEOP online", url: "https://www.ceop.police.uk/safety-centre/",
      detail: "Report child sexual abuse, grooming or exploitation online to CEOP, part of the National Crime Agency. If a child is in immediate danger, call 999." },
    isp: { name: "Your internet provider", who: "Repeated DDoS / being knocked offline", action: "Contact your ISP's support", url: "",
      detail: "Tell your internet provider — they can sometimes change your IP address or add protection. Keeping your router firewall on and using a VPN helps too." },
  };

  // Scam check: known scam "playbooks" aimed at gamers (2026). The checker scans a pasted
  // message; a pattern fires if ANY of its regexes match. All matching is done on-device.
  const SCAM_PATTERNS = [
    { id: "nitro", name: "“Free Discord Nitro” bait", emoji: "🎁",
      want: "Your Discord (or Steam) login — the “free Nitro” is just the hook.",
      match: [/nitro/i],
      flags: [
        "Real Nitro is never handed out by a stranger's DM that makes you log in on another site.",
        "Steam and Discord are different companies — one doesn't give away the other's stuff.",
      ],
      todo: ["Don't click the link or log in.", "Block and report the sender.", "If you already logged in: change that password and turn on 2FA right now."] },
    { id: "vote", name: "“Vote for my team” trap", emoji: "🗳️",
      want: "Your Steam login, via a fake Steam page you're sent to “vote” on.",
      match: [/vote (for )?(my|our) (team|clan)/i, /\bvote\b[^.]{0,40}\bteam\b/i, /support my team.*(link|vote)/i],
      flags: [
        "The “friend” asking is often an already-hacked account.",
        "The vote link leads to a fake Steam login that steals your details.",
      ],
      todo: ["Don't open the link. Message your friend another way to check it's really them.", "Never log in through a link someone sends — go to Steam yourself.", "Report and block if it's a stranger."] },
    { id: "playtest", name: "“Playtest / beta access” malware lure", emoji: "🎮",
      want: "To get you to download malware (an info-stealer) and grab your accounts.",
      match: [/play ?test/i, /\bbeta\b[^.]{0,30}(access|test|key|invite)/i, /test (my|our|this) (new )?game/i, /alpha (access|key|test|build)/i, /download[^.]{0,30}(game|build|installer)/i],
      flags: [
        "“Download and test my unreleased game” is a common way to spread account-stealing malware.",
        "The file or installer is the trap — it runs a stealer the moment you open it.",
      ],
      todo: ["Don't download or run anything they send.", "Only install games from official stores (Steam, Epic, console store).", "If you ran it: disconnect, run a full Windows Defender scan, then change passwords from a clean device."] },
    { id: "skin", name: "“Free skin / knife / inventory” giveaway", emoji: "🔪",
      want: "Your Steam login or a one-sided trade that empties your inventory.",
      match: [/(knife|skin|skins|inventory|case|cases|loot)[^.]{0,40}(free|giving|give ?away|giveaway|don'?t need|do not need|pick|yours|gift|claim|take it|have it)/i, /(free|giveaway|claim)[^.]{0,30}(skin|knife|case|loot)/i, /(don'?t need|have my|take my|you can have|giving away)[^.]{0,20}(knife|skin|skins|stuff|inventory|loot)/i, /quitting[^.]{0,40}(giving|inventory|skins|knife|stuff|have)/i],
      flags: [
        "“I'm quitting, have my skins” and “pick a knife” are classic bait.",
        "They either steal your login on a fake site, or trick you into a trade where you get nothing back.",
      ],
      todo: ["Don't log in anywhere they link.", "Never accept “free” high-value trades from strangers.", "Report and block."] },
    { id: "support", name: "Fake Steam/game “Support” or “moderator”", emoji: "🛟",
      want: "Your password or 2FA code, by pretending your account is in trouble.",
      match: [/(steam|game|server|discord|xbox|epic) (support|moderator|admin|staff|team)/i, /you('| ?a)?ve been reported/i, /report(ed)? (you|your account)/i, /account[^.]{0,30}(suspend|ban|lock|under review|flagged)/i, /verify[^.]{0,20}(to avoid|or) (ban|suspension|lock)/i],
      flags: [
        "Steam Support never contacts you through Discord or Steam chat and asks for your password.",
        "Real staff never need your password or 2FA/Steam Guard code — ever.",
      ],
      todo: ["Don't give any password, code or details.", "Check your account only by opening the official app/site yourself.", "Report the imposter and block them."] },
    { id: "verify", name: "Fake “verify / confirm your account” page", emoji: "🔐",
      want: "Your login details, typed into a page that looks official but isn't.",
      match: [/verif(y|ication)/i, /confirm your (account|identity|login|details)/i, /re-?(login|verify|confirm)/i, /log ?in to (confirm|verify|continue|claim)/i, /captcha[^.]{0,30}(verify|human)/i],
      flags: [
        "Fake login/verification pages are the #1 way accounts get stolen.",
        "A real service won't make you “re-verify” through a link in a DM.",
      ],
      todo: ["Don't type your login into a page you reached from a link.", "Go to the official app or website yourself and check there.", "If you entered details: change the password and turn on 2FA now."] },
    { id: "money", name: "Gift card / crypto / “double your money”", emoji: "💸",
      want: "Your money, gift-card codes, or crypto — none of it comes back.",
      match: [/gift ?card/i, /\b(bitcoin|btc|crypto|ethereum|eth|usdt)\b/i, /cash ?app/i, /double your (money|crypto|coins|deposit)/i, /(send|pay)[^.]{0,20}(to (claim|unlock|receive))/i],
      flags: [
        "“Send a bit to get more back”, gift-card codes, and crypto “doublers” are always scams.",
        "Once a gift-card code or crypto is sent, it's gone — there's no reversing it.",
      ],
      todo: ["Never send money, crypto or gift-card codes to unlock a “prize”.", "Ignore and block.", "If you paid by card, call your bank on 159 straight away."] },
    { id: "romance", name: "Romance / “online gf/bf” scam", emoji: "💔",
      want: "Your money, gift cards, or private photos — later used to blackmail you (sextortion).",
      match: [/(love you|babe|baby|sweetheart|my (gf|bf|girlfriend|boyfriend))[^.]{0,70}(gift ?card|money|cash|paypal|send|help me|cam|webcam|pics?|photos?)/i, /(send|buy) (me )?(a |some )?(gift ?card|nudes?|pics?|photos?|money)/i, /met you (in|on|through)[^.]{0,40}(money|send|gift|cam|lonely)/i, /(trust me|don'?t tell anyone)[^.]{0,40}(pic|photo|cam|money)/i],
      flags: [
        "Someone you met gaming who quickly asks for money, gift cards or photos is almost always a scammer.",
        "“Intimate” photos get used to blackmail you afterwards — never send them, to anyone you've only met online.",
      ],
      todo: ["Never send money, gift cards or photos to someone you met online.", "Stop replying, block them, and keep the messages as evidence.", "If they're threatening you with photos, don't pay — report it to the police (and CEOP if anyone involved is under 18)."] },
    { id: "tournament", name: "Fake tournament / prize invite", emoji: "🏆",
      want: "An “entry fee”, or your login on a fake sign-up page.",
      match: [/(tournament|tourney|esports|scrim|competition)[^.]{0,40}(invite|register|sign ?up|entry|prize|slot|join|qualif)/i, /(won|winner|you'?ve won|claim)[^.]{0,30}(prize|reward|tournament|giveaway)/i, /entry fee/i, /selected to (play|compete|join)/i],
      flags: [
        "Real tournaments don't DM random invites asking for an entry fee or a login.",
        "The sign-up link is often a fake login page, or the “fee” simply vanishes.",
      ],
      todo: ["Don't pay any entry fee or log in through the link.", "Check the tournament on its official site/organiser yourself.", "Report and block if it's an out-of-the-blue DM."] },
    { id: "account", name: "Buying / selling / boosting accounts", emoji: "💼",
      want: "To steal your account, or take your money for one that gets clawed back.",
      match: [/(buy|buying|sell|selling|purchase|trade)[^.]{0,20}(your |my |ur )?(account|acc)\b/i, /cheap (accounts?|accs?)\b/i, /i('| wi)?ll (buy|pay for) your (account|acc)/i, /boost(ing)? (your |my )?(rank|account|elo|mmr)/i, /rank ?up service/i],
      flags: [
        "Buying or selling accounts is against every platform's rules and usually ends in a permanent ban.",
        "“I'll buy your account” is bait to take it off you; “cheap accounts” are stolen and get recovered, leaving you with nothing.",
        "Boosting means handing a stranger your login — they often change it and lock you out.",
      ],
      todo: ["Don't hand over your login or buy a cheap account.", "Keep your account yours — it's the safest thing you own.", "Report and block the seller/buyer."] },
    { id: "cheats", name: "Free cheats / mods / “free currency”", emoji: "🐴",
      want: "To get malware onto your PC, or your login, through a “free” download or generator.",
      match: [/(free )?(cheat|cheats|aimbot|wall ?hack|mod menu|unlock all|cracked|crack)\b/i, /free (v-?bucks|robux|coins|gold|credits|skins|points)/i, /(v-?bucks|robux|coins|gold) (generator|gen)\b/i, /key ?gen/i, /no (ban|survey) (cheat|hack|mod)/i],
      flags: [
        "“Free” cheats, mod menus, cracked games and currency generators are the #1 way gamers' PCs get infected.",
        "There's no real free-currency generator — they only exist to steal logins or install malware.",
      ],
      todo: ["Don't download or run it — treat it as malware.", "Only get games and mods from official stores.", "If you ran one: disconnect, full Windows Defender scan, then change passwords from a clean device."] },
    { id: "urgency", name: "Pressure / “act now or lose your account”", emoji: "⏳",
      want: "To panic you into acting before you think — usually paired with one of the scams above.",
      match: [/within 24 ?h(ou)?rs?/i, /act (now|fast|immediately)/i, /urgent/i, /final warning/i, /account (will be|is going to be|is) (locked|suspended|deleted|banned|closed)/i, /last chance/i],
      flags: [
        "Manufactured urgency (“24 hours or it's deleted!”) is designed to stop you checking.",
        "Real platforms give you time and never pressure you through a DM.",
      ],
      todo: ["Slow down — urgency is the scam.", "Don't act on the message; check your account the official way.", "When in doubt, do nothing and ask someone you trust."] },
  ];

  const COMMON_PASSWORDS = ["123456", "password", "123456789", "12345678", "qwerty", "111111",
    "123123", "abc123", "password1", "iloveyou", "admin", "letmein", "welcome", "monkey", "dragon",
    "football", "gamer", "minecraft", "fortnite", "xbox", "playstation", "roblox", "pokemon"];

  return { CHECKLIST, ACCOUNTS, QUIZ, RECOVER, REPORT_SITUATIONS, REPORT_CHANNELS, COMMON_PASSWORDS, SCAM_PATTERNS };
})();
