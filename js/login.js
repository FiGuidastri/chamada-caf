const SUPABASE_URL = "https://wsyhwirdldljqzrjyepn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qTCnjVYX5oE6oaKmcoedIA_isFhQiyg";
const SUPABASE_REST_URL = `${SUPABASE_URL}/rest/v1`;
const AUTH_SESSION_STORAGE_KEY = "apontamento-auth-session-v1";
const APP_URL = "./app.html";

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginPasswordToggle = document.getElementById("loginPasswordToggle");
const loginSubmit = document.getElementById("loginSubmit");
const loginStatus = document.getElementById("loginStatus");
const ALL_PERMISSIONS = ["apontamento", "atualizar_ativos", "gestao_usuarios", "relatorios", "grafico"];

function formatPersonNamePart(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function buildResponsavelNameFromLogin(login = "") {
  const localPart = (login.split("@")[0] || "").trim();

  if (!localPart) {
    return "";
  }

  return localPart
    .split(".")
    .filter(Boolean)
    .map(formatPersonNamePart)
    .join(" ");
}

function safeWriteStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Nao foi possivel salvar ${key} no armazenamento local.`, error);
  }
}

function safeReadStorage(key, fallbackValue) {
  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : fallbackValue;
  } catch (error) {
    console.error(`Nao foi possivel ler ${key} do armazenamento local.`, error);
    return fallbackValue;
  }
}

function setLoginStatus(message, tone = "") {
  if (!loginStatus) return;

  loginStatus.textContent = message;
  loginStatus.classList.remove("is-error", "is-success");

  if (tone) {
    loginStatus.classList.add(tone);
  }
}

function setPasswordVisibility(isVisible) {
  if (!loginPassword || !loginPasswordToggle) return;

  const visibleIcon = loginPasswordToggle.querySelector(".password-toggle-icon-visible");
  const hiddenIcon = loginPasswordToggle.querySelector(".password-toggle-icon-hidden");
  const toggleText = loginPasswordToggle.querySelector(".password-toggle-text");

  loginPassword.type = isVisible ? "text" : "password";
  loginPasswordToggle.setAttribute("aria-label", isVisible ? "Ocultar senha" : "Mostrar senha");
  loginPasswordToggle.setAttribute("title", isVisible ? "Ocultar senha" : "Mostrar senha");
  loginPasswordToggle.setAttribute("aria-pressed", isVisible ? "true" : "false");

  if (toggleText) {
    toggleText.textContent = isVisible ? "Ocultar" : "Mostrar";
  }

  if (visibleIcon) {
    visibleIcon.hidden = isVisible;
  }

  if (hiddenIcon) {
    hiddenIcon.hidden = !isVisible;
  }
}

function getSupabaseLoginErrorMessage(error) {
  const message = (error?.message || "").toLowerCase();

  if (message.includes("invalid-login")) {
    return "Usuario ou senha incorretos.";
  }

  if (message.includes("failed to fetch")) {
    return "Falha de rede.";
  }

  return error?.message || "Nao foi possivel entrar. Confira usuario e senha.";
}

async function signInWithSupabase(username, password) {
  const response = await fetch(`${SUPABASE_REST_URL}/rpc/login_app_user`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ p_username: username, p_password: password })
  });

  const responseText = await response.text();
  const payload = responseText ? JSON.parse(responseText) : null;

  if (!response.ok) {
    throw new Error(payload?.message || payload?.msg || payload?.error_description || `supabase-auth-${response.status}`);
  }

  return payload;
}

function redirectToApp(authPayload, fallbackUsername = "") {
  const user = authPayload || {};
  const username = user.username || fallbackUsername.trim();
  const role = user.role || "operador";
  const permissions = role === "admin"
    ? ALL_PERMISSIONS
    : (Array.isArray(user.permissions) ? user.permissions : ["apontamento"]);
  const responsavelName = user.display_name || buildResponsavelNameFromLogin(username) || username;

  safeWriteStorage(AUTH_SESSION_STORAGE_KEY, {
    email: username,
    uid: user.id || username,
    providerId: "supabase-sql",
    responsavelName,
    username,
    role,
    permissions,
    sessionToken: user.session_token || user.sessionToken || ""
  });
  window.location.href = APP_URL;
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  const username = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!username || !password) {
    setLoginStatus("Preencha usuario e senha para entrar.", "is-error");
    return;
  }

  loginSubmit.disabled = true;
  setLoginStatus("Validando acesso...", "");

  try {
    const authPayload = await signInWithSupabase(username, password);
    redirectToApp(authPayload, username);
  } catch (error) {
    console.error("Falha ao autenticar.", error);
    setLoginStatus(getSupabaseLoginErrorMessage(error), "is-error");
  } finally {
    loginSubmit.disabled = false;
  }
}

loginForm.addEventListener("submit", handleLoginSubmit);
if (loginPasswordToggle) {
  setPasswordVisibility(false);
  loginPasswordToggle.addEventListener("click", () => {
    setPasswordVisibility(loginPassword.type === "password");
  });
}
loginEmail.focus();

const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
if (savedSession?.email) {
  setLoginStatus("Sessao salva encontrada. Entre novamente se necessario.", "");
} else {
  setLoginStatus("Entre com usuario e senha cadastrados no banco.", "");
}
