import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mlreatvptjygwqzfhkjl.supabase.co";
const SUPABASE_KEY = "sb_publishable__Om9psKbnfT126CCwdR6_A_GVbmE5ss";
const SITE_URL = "https://blxke089.github.io/nexora-website/";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const style = document.createElement("style");
style.textContent = `
.nx-account-btn{display:inline-flex!important;align-items:center;justify-content:center;width:38px;height:38px;padding:0!important;border-radius:50%!important;overflow:hidden;background:linear-gradient(135deg,#263d70,#49316f);box-shadow:0 0 9px #477dff20;border:1px solid #8a9bc533;cursor:pointer;flex:0 0 38px;transition:transform .2s ease,box-shadow .2s ease}
.nx-account-btn:hover{transform:translateY(-1px);box-shadow:0 0 13px #7b65d933}
.nx-account-btn img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;filter:brightness(.72) saturate(.82);opacity:.92;transition:filter .2s ease,opacity .2s ease}
.nx-account-btn:hover img{filter:brightness(.88) saturate(.9);opacity:1}
.nx-account-btn .nx-account-fallback{display:grid;place-items:center;width:100%;height:100%;color:#fff}
.nx-account-btn .nx-account-fallback svg{width:21px;height:21px;fill:currentColor}
.nx-account-btn:focus-visible{outline:2px solid #9ec5ff;outline-offset:3px}
.nx-auth-overlay{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:20px;background:#030611c9;backdrop-filter:blur(12px)}
.nx-auth-overlay.open{display:flex}
.nx-auth-box{width:min(100%,440px);position:relative;padding:32px;border:1px solid #719bff55;border-radius:22px;background:linear-gradient(145deg,#141e38,#090e1e);box-shadow:0 25px 90px #000b,0 0 45px #477dff25;color:#f5f7ff;font-family:Inter,Arial,sans-serif}
.nx-auth-close{position:absolute;top:14px;right:17px;border:0;background:transparent;color:#aab6d1;font-size:26px;cursor:pointer}
.nx-auth-brand{text-align:center;font-size:25px;font-weight:900;letter-spacing:1px;background:linear-gradient(100deg,#70c4ff,#b47aff,#65e2ff,#70c4ff);background-size:250% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:logoGradient 4s linear infinite;filter:drop-shadow(0 0 7px #579bff45)}
@keyframes logoGradient{to{background-position:250% center}}
.nx-auth-box h2{text-align:center;margin:10px 0 7px;font-size:24px}
.nx-auth-sub{text-align:center;color:#aab6d1;font-size:13px;margin-bottom:23px}
.nx-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:19px;padding:5px;border:1px solid #ffffff16;border-radius:15px;background:linear-gradient(135deg,#ffffff0b,#ffffff03);box-shadow:inset 0 1px #ffffff0a,0 8px 22px #0002;backdrop-filter:blur(16px)}
.nx-auth-tabs button,.nx-auth-secondary{position:relative;overflow:hidden;border:1px solid transparent;background:rgba(255,255,255,.025);color:#aebbd4;padding:12px 11px;border-radius:11px;cursor:pointer;font-weight:750;font-size:12px;transition:transform .22s ease,color .22s ease,border-color .22s ease,background .22s ease,box-shadow .22s ease}
.nx-auth-tabs button:before{content:"";position:absolute;inset:0;transform:translateX(-130%) skewX(-20deg);background:linear-gradient(90deg,transparent,#ffffff20,transparent);transition:transform .55s ease}
.nx-auth-tabs button:hover{color:#fff;border-color:#8fb4ff45;background:#ffffff0b;transform:translateY(-1px)}
.nx-auth-tabs button:hover:before{transform:translateX(130%) skewX(-20deg)}
.nx-auth-tabs button.active{color:#fff;border-color:#73aaff99;background:linear-gradient(120deg,#367fff55,#8c5cff42);box-shadow:inset 0 1px #ffffff30,0 5px 18px #477dff22,0 0 18px #477dff15}
.nx-auth-tabs button.active:after{content:"";position:absolute;left:25%;right:25%;bottom:0;height:2px;border-radius:5px;background:linear-gradient(90deg,#65d8ff,#aa81ff);box-shadow:0 0 10px #8b9cff}
.nx-auth-field{display:block;margin:13px 0;color:#c5d0e7;font-size:12px;font-weight:700}
.nx-auth-field input{display:block;width:100%;margin-top:7px;padding:13px 14px;border:1px solid #ffffff22;border-radius:10px;background:#080e1d;color:white;outline:none}
.nx-auth-field input:focus{border-color:#579bff;box-shadow:0 0 0 3px #579bff20}
.nx-auth-submit{display:inline-flex;align-items:center;justify-content:center;width:auto;min-width:118px;min-height:40px;margin:0;padding:9px 18px;border:1px solid #ffffff35;border-radius:11px;color:#e5edff;font-size:12px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,rgba(255,255,255,.11),rgba(111,145,255,.16));box-shadow:inset 0 1px #ffffff20,0 5px 16px #0002;backdrop-filter:blur(14px);transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease,background .22s ease}
.nx-auth-submit:hover{transform:translateY(-2px);border-color:#9bbaff88;color:#fff;background:linear-gradient(135deg,#ffffff1b,#806bff30);box-shadow:0 8px 22px #477dff24,inset 0 1px #ffffff28}
.nx-auth-submit:active{transform:scale(.98)}
.nx-auth-submit:disabled{opacity:.65;cursor:wait;transform:none}
.nx-auth-footer-actions{display:flex;justify-content:flex-end;align-items:center;margin-top:12px}
.nx-auth-discord{display:grid;place-items:center;width:54px;height:54px;margin:12px auto 0;padding:0;border:1px solid #8795ff55;border-radius:18px;color:#fff;cursor:pointer;background:linear-gradient(145deg,#6875f5,#4654d9);box-shadow:0 8px 24px #5865f244,inset 0 1px #ffffff35;transition:transform .22s ease,box-shadow .22s ease,filter .22s ease}
.nx-auth-discord svg{width:29px;height:29px;fill:currentColor}
.nx-auth-discord:hover{transform:translateY(-3px) scale(1.05);filter:brightness(1.12);box-shadow:0 13px 30px #5865f266,0 0 24px #7785ff55}
.nx-auth-discord:active{transform:scale(.97)}
.nx-auth-discord:focus-visible{outline:2px solid #aeb8ff;outline-offset:4px}
.nx-auth-social-label{display:flex;align-items:center;gap:12px;margin:19px 0 3px;color:#8998b8;font-size:11px;font-weight:700;letter-spacing:.5px}
.nx-auth-social-label:before,.nx-auth-social-label:after{content:"";height:1px;flex:1;background:linear-gradient(90deg,transparent,#ffffff26)}
.nx-auth-social-label:after{background:linear-gradient(90deg,#ffffff26,transparent)}
.nx-auth-social{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.nx-auth-social-label{display:block;width:100%;text-align:center;justify-content:initial}
.nx-auth-social-label:before{display:none!important}
.nx-auth-social-label:after{display:none!important}
.nx-auth-forgot{display:block;width:max-content;margin:5px 0 12px auto;padding:5px 0;color:#9ec5ff;font:600 12px Inter,Arial,sans-serif;cursor:pointer;background:none;border:0;transition:color .2s ease,text-shadow .2s ease}
.nx-auth-forgot:hover{color:#d5c5ff;text-shadow:0 0 14px #9b75ff99}
.nx-auth-forgot:focus-visible{outline:2px solid #9ec5ff;outline-offset:4px;border-radius:4px}
.nx-auth-divider{display:flex;align-items:center;gap:12px;color:#7584a5;font-size:11px;margin:17px 0}
.nx-auth-divider:before,.nx-auth-divider:after{content:"";height:1px;background:#ffffff20;flex:1}
.nx-auth-message{min-height:18px;margin-top:13px;color:#9ec5ff;font-size:12px;line-height:1.5;text-align:center}
.nx-auth-legal{margin-top:16px;color:#7584a5;font-size:10px;line-height:1.6;text-align:center}
.nx-auth-consent{display:flex;align-items:flex-start;gap:9px;margin:13px 0 4px;color:#93a2bf;font-size:10px;line-height:1.6;text-align:left}
.nx-auth-consent input{flex:0 0 14px;width:14px;height:14px;margin:2px 0 0;accent-color:#7b79ff}
.nx-auth-consent a{color:#a9c8ff;text-decoration:none}
.nx-auth-consent a:hover{text-decoration:underline}
@media(max-width:700px){.nx-account-btn{width:34px;height:34px;flex-basis:34px}.nx-auth-box{padding:27px 21px}}
`;
document.head.appendChild(style);

const overlay = document.createElement("div");
overlay.className = "nx-auth-overlay";
overlay.innerHTML = `
  <div class="nx-auth-box" role="dialog" aria-modal="true" aria-labelledby="nxAuthTitle">
    <button class="nx-auth-close" type="button" aria-label="Schließen">×</button>
    <div class="nx-auth-brand">NEXORA</div>
    <h2 id="nxAuthTitle">Willkommen zurück</h2>
    <p class="nx-auth-sub">Melde dich an oder erstelle dein Konto.</p>
    <div class="nx-auth-tabs">
      <button type="button" class="active" data-mode="login">Anmelden</button>
      <button type="button" data-mode="register">Registrieren</button>
    </div>
    <form id="nxAuthForm">
      <label class="nx-auth-field">E-Mail-Adresse<input id="nxAuthEmail" type="email" autocomplete="email" required placeholder="name@example.com"></label>
      <label class="nx-auth-field">Passwort<input id="nxAuthPassword" type="password" autocomplete="current-password" minlength="6" required placeholder="Mindestens 6 Zeichen"></label>
      <button id="nxForgot" class="nx-auth-forgot" type="button">Passwort vergessen?</button>
      </form>
    <div class="nx-auth-social">
      <div class="nx-auth-social-label">Anmelden mit:</div>
      <button class="nx-auth-discord" id="nxDiscordLogin" type="button" aria-label="Mit Discord anmelden" title="Mit Discord anmelden">
        <svg viewBox="0 0 127.14 96.36" role="img" aria-hidden="true"><path d="M107.7 8.07A105.15 105.15 0 0 0 81.47 0a72.06 72.06 0 0 0-3.36 6.84 97.68 97.68 0 0 0-29.1 0A72.37 72.37 0 0 0 45.65 0a105.89 105.89 0 0 0-26.25 8.09C2.78 32.65-1.71 56.6.54 80.21a105.73 105.73 0 0 0 32.2 16.15 77.7 77.7 0 0 0 6.9-11.18 68.42 68.42 0 0 1-10.87-5.18c.91-.66 1.8-1.34 2.66-2.04 20.96 9.82 43.7 9.82 64.41 0 .87.7 1.76 1.38 2.67 2.04a68.68 68.68 0 0 1-10.89 5.19 77 77 0 0 0 6.9 11.17 105.1 105.1 0 0 0 32.21-16.15c2.64-27.38-4.52-51.1-19.03-72.14ZM42.45 65.65c-6.27 0-11.43-5.75-11.43-12.8s5.05-12.8 11.43-12.8 11.54 5.8 11.43 12.8c0 7.05-5.05 12.8-11.43 12.8Zm42.24 0c-6.27 0-11.43-5.75-11.43-12.8s5.05-12.8 11.43-12.8 11.54 5.8 11.43 12.8c0 7.05-5.05 12.8-11.43 12.8Z"/></svg>
      </button>
    </div>
    <label class="nx-auth-consent"><input id="nxLegalConsent" type="checkbox"><span>Ich akzeptiere die <a href="terms.html" target="_blank" rel="noopener">Nutzungsbedingungen</a> und die <a href="community-guidelines.html" target="_blank" rel="noopener">Community Guidelines</a>.</span></label>
    <div class="nx-auth-footer-actions">
      <button class="nx-auth-submit" id="nxAuthSubmit" type="submit" form="nxAuthForm">Anmelden</button>
    </div>
    <p class="nx-auth-message" id="nxAuthMessage" role="status"></p>
    <p class="nx-auth-legal">Mit der Registrierung stimmst du der Nutzung deines Kontos für NEXORA zu.</p>
  </div>`;
document.body.appendChild(overlay);

let mode = "login";
const message = document.getElementById("nxAuthMessage");
const form = document.getElementById("nxAuthForm");
const title = document.getElementById("nxAuthTitle");
const submit = document.getElementById("nxAuthSubmit");
const password = document.getElementById("nxAuthPassword");
const forgot = document.getElementById("nxForgot");
const legalConsent = document.getElementById("nxLegalConsent");

function showMessage(text, error = false) {
  message.textContent = text;
  message.style.color = error ? "#ff9caa" : "#9ec5ff";
}
function setMode(next) {
  mode = next;
  title.textContent = mode === "login" ? "Willkommen zurück" : "Konto erstellen";
  submit.textContent = mode === "login" ? "Anmelden" : "Konto erstellen";
  password.autocomplete = mode === "login" ? "current-password" : "new-password";
  forgot.style.display = mode === "login" ? "block" : "none";
  legalConsent.checked = false;
  legalConsent.required = mode === "register";
  overlay.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  showMessage("");
}
function openModal() {
  setMode("login");
  overlay.classList.add("open");
  document.getElementById("nxAuthEmail").focus();
}
function closeModal() { overlay.classList.remove("open"); }
overlay.querySelector(".nx-auth-close").addEventListener("click", closeModal);
overlay.addEventListener("click", e => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
overlay.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

form.addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("nxAuthEmail").value.trim();
  const passwordValue = password.value;
  if (mode === "register" && !legalConsent.checked) return showMessage("Bitte akzeptiere die Nutzungsbedingungen und Community Guidelines.", true);
  submit.disabled = true;
  submit.textContent = "Bitte warten …";
  showMessage("");
  try {
    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email, password: passwordValue,
        options: { emailRedirectTo: SITE_URL, data: { accepted_terms_version: "2026-12-19", accepted_community_guidelines_version: "2026-12-19", accepted_legal_at: new Date().toISOString() } }
      });
      if (error) throw error;
      if (data.session) {
        window.location.href = new URL("profile.html", SITE_URL).href;
      } else {
        showMessage("Fast geschafft! Bitte bestätige deine E-Mail-Adresse über den Link in deinem Postfach.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: passwordValue });
      if (error) throw error;
      window.location.href = new URL("profile.html", SITE_URL).href;
    }
  } catch (error) {
    showMessage(error.message || "Es ist ein Fehler aufgetreten.", true);
  } finally {
    submit.disabled = false;
    submit.textContent = mode === "login" ? "Anmelden" : "Konto erstellen";
  }
});

forgot.addEventListener("click", async () => {
  const email = document.getElementById("nxAuthEmail").value.trim();
  if (!email) return showMessage("Bitte gib zuerst deine E-Mail-Adresse ein.", true);
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: SITE_URL + "?password-reset=1"
  });
  showMessage(error ? error.message : "Wir haben dir einen Link zum Zurücksetzen deines Passworts geschickt.", !!error);
});

// Warm up the authentication and Discord hosts so the OAuth redirect can begin with less connection setup.
for (const origin of ["https://mlreatvptjygwqzfhkjl.supabase.co", "https://discord.com"]) {
  if (!document.querySelector('link[rel="preconnect"][href="' + origin + '"]')) {
    const hint = document.createElement("link");
    hint.rel = "preconnect";
    hint.href = origin;
    hint.crossOrigin = "anonymous";
    document.head.appendChild(hint);
  }
}

const discordLoginButton = document.getElementById("nxDiscordLogin");
discordLoginButton.addEventListener("click", async () => {
  if (!legalConsent.checked) return showMessage("Bitte akzeptiere vor der Discord-Anmeldung die Nutzungsbedingungen und Community Guidelines.", true);
  if (discordLoginButton.disabled) return;
  discordLoginButton.disabled = true;
  discordLoginButton.setAttribute("aria-busy", "true");
  discordLoginButton.title = "Verbinde mit Discord …";
  discordLoginButton.style.opacity = ".7";
  discordLoginButton.style.cursor = "wait";
  showMessage("Verbindung zu Discord wird hergestellt …");
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: new URL("profile.html", SITE_URL).href }
    });
    if (error) throw error;
    // Supabase redirects the browser automatically after it creates the OAuth URL.
  } catch (error) {
    discordLoginButton.disabled = false;
    discordLoginButton.removeAttribute("aria-busy");
    discordLoginButton.title = "Mit Discord anmelden";
    discordLoginButton.style.opacity = "";
    discordLoginButton.style.cursor = "";
    showMessage(error.message || "Discord-Anmeldung konnte nicht gestartet werden.", true);
  }
});

const nav = document.querySelector("nav .nav-links") || document.querySelector("nav");
if (nav) {
  const accountButton = nav.querySelector(".nx-account-btn") || document.createElement("a");
  accountButton.href = "profile.html";
  accountButton.className = "nx-account-btn";
  if (!accountButton.querySelector("img")) {
    accountButton.innerHTML = '<span class="nx-account-fallback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v2h15v-2c0-2.8-3.3-5-7.5-5Z"/></svg></span>';
  }
  accountButton.setAttribute("aria-label", "Anmelden");
  accountButton.title = "Anmelden";
  accountButton.addEventListener("click", async e => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { e.preventDefault(); openModal(); }
  });
  if (!accountButton.isConnected) nav.appendChild(accountButton);
  const updateAccountButton = session => {
    const loggedIn = !!session;
    accountButton.href = loggedIn ? "profile.html" : "#";
    accountButton.setAttribute("aria-label", loggedIn ? "Mein Profil" : "Anmelden");
    accountButton.title = loggedIn ? "Mein Profil" : "Anmelden";
    // Keep the same neutral profile symbol on every page; never show the Discord avatar here.
    accountButton.innerHTML = '<span class="nx-account-fallback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v2h15v-2c0-2.8-3.3-5-7.5-5Z"/></svg></span>';
  };
  const { data: { session } } = await supabase.auth.getSession();
  updateAccountButton(session);
  supabase.auth.onAuthStateChange((_event, session) => updateAccountButton(session));
}

const { data: { session: initialSession } } = await supabase.auth.getSession();
if (initialSession && new URLSearchParams(location.search).has("password-reset")) {
  const newPassword = prompt("Bitte gib dein neues Passwort ein (mindestens 6 Zeichen):");
  if (newPassword && newPassword.length >= 6) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    alert(error ? error.message : "Dein Passwort wurde geändert.");
  }
}

export { supabase };
