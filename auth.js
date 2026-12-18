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
.nx-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px}
.nx-auth-tabs button,.nx-auth-secondary{border:1px solid #ffffff20;background:#111a2d;color:#b9c6e1;padding:11px;border-radius:10px;cursor:pointer;font-weight:700}
.nx-auth-tabs button.active{background:#397dff30;border-color:#579bff;color:#fff}
.nx-auth-field{display:block;margin:13px 0;color:#c5d0e7;font-size:12px;font-weight:700}
.nx-auth-field input{display:block;width:100%;margin-top:7px;padding:13px 14px;border:1px solid #ffffff22;border-radius:10px;background:#080e1d;color:white;outline:none}
.nx-auth-field input:focus{border-color:#579bff;box-shadow:0 0 0 3px #579bff20}
.nx-auth-submit,.nx-auth-discord{width:100%;border:0;border-radius:10px;padding:14px;margin-top:12px;color:#fff;font-weight:800;cursor:pointer;background:linear-gradient(110deg,#388cff,#824aff);box-shadow:0 0 22px #477dff35}
.nx-auth-discord{background:#5865f2}
.nx-auth-forgot{display:block;text-align:right;margin:4px 0 8px;color:#9ec5ff;font-size:12px;cursor:pointer;background:none;border:0}
.nx-auth-divider{display:flex;align-items:center;gap:12px;color:#7584a5;font-size:11px;margin:17px 0}
.nx-auth-divider:before,.nx-auth-divider:after{content:"";height:1px;background:#ffffff20;flex:1}
.nx-auth-message{min-height:18px;margin-top:13px;color:#9ec5ff;font-size:12px;line-height:1.5;text-align:center}
.nx-auth-legal{margin-top:16px;color:#7584a5;font-size:10px;line-height:1.6;text-align:center}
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
      <button class="nx-auth-submit" id="nxAuthSubmit" type="submit">Anmelden</button>
    </form>
    <div class="nx-auth-divider">ODER</div>
    <button class="nx-auth-discord" id="nxDiscordLogin" type="button">Mit Discord fortfahren</button>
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
  submit.disabled = true;
  submit.textContent = "Bitte warten …";
  showMessage("");
  try {
    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email, password: passwordValue,
        options: { emailRedirectTo: SITE_URL }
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

document.getElementById("nxDiscordLogin").addEventListener("click", async () => {
  showMessage("Weiterleitung zu Discord …");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: { redirectTo: new URL("profile.html", SITE_URL).href }
  });
  if (error) showMessage(error.message, true);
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
    if (!session) {
      accountButton.href = "#";
      accountButton.setAttribute("aria-label", "Anmelden");
      accountButton.title = "Anmelden";
      accountButton.innerHTML = '<span class="nx-account-fallback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v2h15v-2c0-2.8-3.3-5-7.5-5Z"/></svg></span>';
      return;
    }
    const user = session.user || {};
    const discord = (user.identities || []).find(identity => identity.provider === "discord");
    const identityData = discord?.identity_data || {};
    const avatar = identityData.avatar_url || identityData.picture || user.user_metadata?.avatar_url || user.user_metadata?.picture || "";
    accountButton.href = "profile.html";
    accountButton.setAttribute("aria-label", "Mein Profil");
    accountButton.title = "Mein Profil";
    if (avatar) {
      const image = document.createElement("img");
      image.src = avatar;
      image.alt = "";
      image.referrerPolicy = "no-referrer";
      image.onerror = () => {
        accountButton.innerHTML = '<span class="nx-account-fallback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v2h15v-2c0-2.8-3.3-5-7.5-5Z"/></svg></span>';
      };
      accountButton.replaceChildren(image);
    } else {
      accountButton.innerHTML = '<span class="nx-account-fallback" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v2h15v-2c0-2.8-3.3-5-7.5-5Z"/></svg></span>';
    }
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
