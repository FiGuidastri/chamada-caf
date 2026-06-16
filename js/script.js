const segmentTemplates = {
  sementes: {
    label: "Sementes",
    rows: [
      { setor: "Abastecedor", quantidade: 3 },
      { setor: "Trava", quantidade: 5 },
      { setor: "Fechamento", quantidade: 3 },
      { setor: "Alça", quantidade: 5 },
      { setor: "Fundo", quantidade: 3 },
      { setor: "Tampa", quantidade: 3 }
    ]
  },
  industria: {
    label: "Industria",
    rows: [
      { setor: "Abastecedor", quantidade: 3 },
      { setor: "Alça", quantidade: 5 },
      { setor: "Fundo", quantidade: 3 },
      { setor: "Tampa", quantidade: 3 }
    ]
  },
  acucar: {
    label: "Acucar",
    rows: [
      { setor: "Abastecedor", quantidade: 3 },
      { setor: "Inflador", quantidade: 3 },
      { setor: "Alça", quantidade: 5 },
      { setor: "Fundo", quantidade: 3 },
      { setor: "Tampa", quantidade: 3 }
    ]
  }
};

const revisaoDobraTemplate = [
  { setor: "Revisao", quantidade: 3 },
  { setor: "Dobra", quantidade: 3 }
];

const acessorioTemplates = [
  {
    label: "Acessorio 1",
    rows: [
      { setor: "Preparacao", quantidade: 3 },
      { setor: "Valvula", quantidade: 4 },
      { setor: "Fundo", quantidade: 3 }
    ]
  },
  {
    label: "Acessorio 2",
    rows: [
      { setor: "Preparacao", quantidade: 3 },
      { setor: "Valvula", quantidade: 4 },
      { setor: "Fundo", quantidade: 3 }
    ]
  },
  {
    label: "Acessorio 3",
    rows: [
      { setor: "Preparacao", quantidade: 2 },
      { setor: "Valvula", quantidade: 2 },
      { setor: "Tampa", quantidade: 3 }
    ]
  },
  {
    label: "Acessorio 4",
    rows: [
      { setor: "Preparacao", quantidade: 2 },
      { setor: "Valvula", quantidade: 2 },
      { setor: "Tampa", quantidade: 3 }
    ]
  },
  {
    label: "Acessorio 5",
    rows: [
      { setor: "Preparacao", quantidade: 3 },
      { setor: "Valvula", quantidade: 4 },
      { setor: "Fundo", quantidade: 3 },
      { setor: "Tampa", quantidade: 3 }
    ]
  },
  {
    label: "Travete e Sobrealça",
    rows: [
      { setor: "Abastecedor", quantidade: 2 },
      { setor: "Travete", quantidade: 12 },
      { setor: "Sobrealça", quantidade: 4 }
    ]
  }
];

const SUPABASE_URL = "https://wsyhwirdldljqzrjyepn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qTCnjVYX5oE6oaKmcoedIA_isFhQiyg";
const SUPABASE_REST_URL = `${SUPABASE_URL}/rest/v1`;
const ACTIVE_STATUS = "ativo";
const MAX_NAME_SUGGESTIONS = 12;
const ACTIVE_NAMES_CACHE_KEY = "apontamento-active-names-v1";
const HISTORY_STORAGE_KEY = "apontamento-history-v1";
const DRAFT_STORAGE_KEY = "apontamento-drafts-v1";
const LAST_SNAPSHOT_STORAGE_KEY = "apontamento-last-snapshot-v1";
const AUTH_SESSION_STORAGE_KEY = "apontamento-auth-session-v1";
const THEME_STORAGE_KEY = "apontamento-theme-v1";
const LOGIN_PAGE_URL = "./index.html";
const ALL_PERMISSIONS = ["apontamento", "atualizar_ativos", "gestao_usuarios", "relatorios", "grafico"];
const ROLE_PERMISSIONS = {
  admin: ALL_PERMISSIONS,
  supervisor: ["apontamento", "relatorios", "grafico"],
  lider: ["apontamento"]
};
const MAX_HISTORY_ITEMS = 8;
const AUTO_SAVE_DELAY = 500;
const MAX_PROJECTION_HOURS = 8.8;
const PROJECTION_ROW_COUNT = 7;
let nomesAtivos = [];
let colaboradoresPorNome = new Map();
let activeNamesLoadState = "idle";
let processMetas = [];
let reportEditSuggestions = {
  celula: [],
  setor: [],
  responsavel: []
};
let activeSuggestionInput = null;
let activeSuggestionIndex = -1;
let autoSaveTimer = null;
let logoutInProgress = false;
let sessionExpiredHandled = false;
let currentAuthenticatedUser = null;
let projectionDragState = null;

const sessionUserLabel = document.getElementById("sessionUserLabel");
const floatingChangePasswordButton = document.getElementById("floatingChangePasswordButton");
const floatingLogoutButton = document.getElementById("floatingLogoutButton");
const themeToggle = document.getElementById("themeToggle");
const appViewButtons = document.querySelectorAll("[data-view-target]");
const appViews = document.querySelectorAll("[data-view]");
const projectionCalculatorToggle = document.getElementById("projectionCalculatorToggle");
const projectionCalculator = document.getElementById("projectionCalculator");
const projectionCalculatorHeader = document.getElementById("projectionCalculatorHeader");
const projectionCalculatorMinimize = document.getElementById("projectionCalculatorMinimize");
const projectionCalculatorClose = document.getElementById("projectionCalculatorClose");
const projectionTableBody = document.getElementById("projectionTableBody");
const projectionMetaTotal = document.getElementById("projectionMetaTotal");
const projectionHoursTotal = document.getElementById("projectionHoursTotal");
const projectionHoursStatus = document.getElementById("projectionHoursStatus");
const dataApontamento = document.getElementById("dataApontamento");
const dataApontamentoField = document.getElementById("dataApontamentoField");
const dataApontamentoMensagem = document.getElementById("dataApontamentoMensagem");
const celula = document.getElementById("celula");
const segmento = document.getElementById("segmento");
const segmentoField = document.getElementById("segmentoField");
const responsavelDisplay = document.getElementById("responsavelDisplay");
const resumoData = document.getElementById("resumoData");
const resumoCelula = document.getElementById("resumoCelula");
const resumoSegmento = document.getElementById("resumoSegmento");
const tableContainer = document.getElementById("tableContainer");
const gerarTabelaBtn = document.getElementById("gerarTabela");
const finalizarApontamentoBtn = document.getElementById("finalizarApontamento");
const limparFormularioBtn = document.getElementById("limparFormulario");
const historyStatus = document.getElementById("historyStatus");
const activeNameOptions = document.getElementById("activeNameOptions");
const reviewModal = document.getElementById("reviewModal");
const reviewMeta = document.getElementById("reviewMeta");
const reviewList = document.getElementById("reviewList");
const reviewCloseButton = document.getElementById("reviewCloseButton");
const reviewCancelButton = document.getElementById("reviewCancelButton");
const reviewConfirmButton = document.getElementById("reviewConfirmButton");
const cadastroImportText = document.getElementById("cadastroImportText");
const cadastroImportFile = document.getElementById("cadastroImportFile");
const previewCadastroImportButton = document.getElementById("previewCadastroImport");
const clearCadastroImportButton = document.getElementById("clearCadastroImport");
const confirmCadastroImportButton = document.getElementById("confirmCadastroImport");
const cadastroImportStatus = document.getElementById("cadastroImportStatus");
const cadastroImportSummary = document.getElementById("cadastroImportSummary");
const cadastroImportPreview = document.getElementById("cadastroImportPreview");
const reloadCadastroDirectoryButton = document.getElementById("reloadCadastroDirectory");
const cadastroDirectorySearch = document.getElementById("cadastroDirectorySearch");
const cadastroDirectoryStatus = document.getElementById("cadastroDirectoryStatus");
const cadastroDirectoryDepartamento = document.getElementById("cadastroDirectoryDepartamento");
const cadastroDirectorySecao = document.getElementById("cadastroDirectorySecao");
const cadastroDirectoryStatusText = document.getElementById("cadastroDirectoryStatusText");
const cadastroDirectoryTableBody = document.getElementById("cadastroDirectoryTableBody");
const metaSetorInput = document.getElementById("metaSetorInput");
const metaProcessoInput = document.getElementById("metaProcessoInput");
const metaHoraInput = document.getElementById("metaHoraInput");
const metaDiaInput = document.getElementById("metaDiaInput");
const openMetaCreateButton = document.getElementById("openMetaCreateButton");
const metaEditorCard = document.getElementById("metaEditorCard");
const metaEditorTitle = document.getElementById("metaEditorTitle");
const saveMetaButton = document.getElementById("saveMetaButton");
const cancelMetaEditButton = document.getElementById("cancelMetaEditButton");
const metasStatus = document.getElementById("metasStatus");
const metasTableBody = document.getElementById("metasTableBody");
const metaSearchInput = document.getElementById("metaSearchInput");
const userAdminUsername = document.getElementById("userAdminUsername");
const userAdminPassword = document.getElementById("userAdminPassword");
const userAdminRole = document.getElementById("userAdminRole");
const createUserButton = document.getElementById("createUserButton");
const createUserPermissions = document.getElementById("createUserPermissions");
const userAdminStatus = document.getElementById("userAdminStatus");
const userAdminTableBody = document.getElementById("userAdminTableBody");
const userEditModal = document.getElementById("userEditModal");
const userEditTitle = document.getElementById("userEditTitle");
const userEditPassword = document.getElementById("userEditPassword");
const userEditRole = document.getElementById("userEditRole");
const editUserPermissions = document.getElementById("editUserPermissions");
const userEditActive = document.getElementById("userEditActive");
const userEditCloseButton = document.getElementById("userEditCloseButton");
const cancelUserEditButton = document.getElementById("cancelUserEditButton");
const saveUserEditButton = document.getElementById("saveUserEditButton");
const changePasswordModal = document.getElementById("changePasswordModal");
const changePasswordCloseButton = document.getElementById("changePasswordCloseButton");
const currentPasswordInput = document.getElementById("currentPasswordInput");
const newPasswordInput = document.getElementById("newPasswordInput");
const confirmNewPasswordInput = document.getElementById("confirmNewPasswordInput");
const changePasswordStatus = document.getElementById("changePasswordStatus");
const saveOwnPasswordButton = document.getElementById("saveOwnPasswordButton");
const reportFilterMode = document.getElementById("reportFilterMode");
const reportSingleDate = document.getElementById("reportSingleDate");
const reportStartDate = document.getElementById("reportStartDate");
const reportEndDate = document.getElementById("reportEndDate");
const reportMonth = document.getElementById("reportMonth");
const reportCelulaFilter = document.getElementById("reportCelulaFilter");
const loadReportButton = document.getElementById("loadReportButton");
const exportReportCsvButton = document.getElementById("exportReportCsvButton");
const reportStatus = document.getElementById("reportStatus");
const reportTableHeadRow = document.getElementById("reportTableHeadRow");
const reportTableBody = document.getElementById("reportTableBody");
const reportEditModal = document.getElementById("reportEditModal");
const reportEditCloseButton = document.getElementById("reportEditCloseButton");
const cancelReportEditButton = document.getElementById("cancelReportEditButton");
const saveReportEditButton = document.getElementById("saveReportEditButton");
const reportEditData = document.getElementById("reportEditData");
const reportEditCelula = document.getElementById("reportEditCelula");
const reportEditSetor = document.getElementById("reportEditSetor");
const reportEditNome = document.getElementById("reportEditNome");
const reportEditMetaDia = document.getElementById("reportEditMetaDia");
const reportEditProducaoDia = document.getElementById("reportEditProducaoDia");
const reportEditObservacao = document.getElementById("reportEditObservacao");
const reportEditResponsavel = document.getElementById("reportEditResponsavel");
const graphFilterMode = document.getElementById("graphFilterMode");
const graphSingleDate = document.getElementById("graphSingleDate");
const graphStartDate = document.getElementById("graphStartDate");
const graphEndDate = document.getElementById("graphEndDate");
const graphMonth = document.getElementById("graphMonth");
const graphPointingStatus = document.getElementById("graphPointingStatus");
const loadGraphButton = document.getElementById("loadGraphButton");
const graphStatus = document.getElementById("graphStatus");
const graphHiddenItemsPanel = document.getElementById("graphHiddenItemsPanel");
const graphMatrixHeader = document.getElementById("graphMatrixHeader");
const graphMatrixBody = document.getElementById("graphMatrixBody");
const floatingSuggestions = document.createElement("div");
const appNotification = document.createElement("div");
let pendingReviewRows = [];
let pendingCadastroImport = null;
let appUsers = [];
let editingUser = null;
let currentReportRows = [];
let currentReportFilterKey = "";
let editingReportRowId = null;
let currentGraphRows = [];
let currentGraphRange = null;
let currentGraphHiddenItems = [];
let graphHiddenItemsAvailable = true;
let graphAdminResponsavelKeys = new Set();
let editingMetaKey = null;
let cadastroDirectoryRows = [];

const graphLineDefinitions = [
  { key: "revisao-dobra", label: "Revisao/Dobra" },
  { key: "acessorio", label: "Acessorio" },
  { key: "maquina-automatica", label: "Maquina Automatica" },
  ...Array.from({ length: 9 }, (_, index) => ({
    key: `celula-${index + 1}`,
    label: `Celula ${String(index + 1).padStart(2, "0")}`
  }))
];

floatingSuggestions.className = "floating-suggestions";
floatingSuggestions.hidden = true;
document.body.appendChild(floatingSuggestions);

appNotification.className = "app-notification";
appNotification.hidden = true;
document.body.appendChild(appNotification);
let appNotificationTimer = null;

function formatDate(dateValue) {
  if (!dateValue) return "Nenhuma data definida";
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateTimeForReport(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR");
}

function formatDateInputValue(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function showDateValidationMessage(message = "") {
  if (!dataApontamentoMensagem || !dataApontamentoField) return;

  const hasMessage = Boolean(message);
  dataApontamentoMensagem.hidden = !hasMessage;
  dataApontamentoMensagem.textContent = message;
  dataApontamentoField.classList.toggle("is-invalid", hasMessage);
}

function showAppNotification(message, duration = 3000) {
  return new Promise((resolve) => {
    if (!appNotification) {
      resolve();
      return;
    }

    window.clearTimeout(appNotificationTimer);
    appNotification.textContent = message;
    appNotification.hidden = false;
    appNotification.classList.add("is-visible");

    appNotificationTimer = window.setTimeout(() => {
      appNotification.classList.remove("is-visible");
      appNotification.hidden = true;
      resolve();
    }, duration);
  });
}

function getPreferredTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  const normalizedTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = normalizedTheme;
  localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);

  if (themeToggle) {
    const isDark = normalizedTheme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.querySelector(".theme-toggle-icon").textContent = isDark ? "☀" : "☾";
    themeToggle.querySelector(".theme-toggle-text").textContent = isDark ? "Light" : "Dark";
  }
}

function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
}

function isAdminUser() {
  const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
  const role = normalizeUserRole(currentAuthenticatedUser?.role || savedSession?.role || "");

  return role === "admin";
}

function normalizeUserRole(role = "") {
  const normalizedRole = normalizeText(role);
  if (normalizedRole === "admin") return "admin";
  if (normalizedRole === "supervisor") return "supervisor";
  if (normalizedRole === "lider" || normalizedRole === "leader") return "lider";
  if (normalizedRole === "gestor") return "supervisor";
  return "lider";
}

function getPermissionsForRole(role = "") {
  const normalizedRole = normalizeUserRole(role);
  return [...(ROLE_PERMISSIONS[normalizedRole] || ROLE_PERMISSIONS.lider)];
}

function getEffectivePermissions(role = "", permissions = []) {
  const normalizedRole = normalizeUserRole(role);
  if (ROLE_PERMISSIONS[normalizedRole]) {
    return getPermissionsForRole(normalizedRole);
  }

  return Array.isArray(permissions) && permissions.length ? permissions : getPermissionsForRole("lider");
}

function canManageReportRows() {
  return isAdminUser();
}

function canHideGraphItems() {
  return isAdminUser();
}

function getTodayDateInputValue() {
  return formatDateInputValue(new Date());
}

function getYesterdayDateInputValue() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatDateInputValue(yesterday);
}

function canUseYesterdayDate() {
  const now = new Date();
  const currentMinutes = (now.getHours() * 60) + now.getMinutes();
  const cutoffMinutes = (YESTERDAY_CUTOFF_HOUR * 60) + YESTERDAY_CUTOFF_MINUTE;
  return currentMinutes <= cutoffMinutes;
}

function canCurrentApontamentoUseYesterdayDate() {
  return isAcessorio() || isRevisaoDobra();
}

function updateApontamentoDateLimits() {
  if (!dataApontamento) return;

  dataApontamento.removeAttribute("min");
  dataApontamento.removeAttribute("max");

  if (isAdminUser()) return;

  const today = getTodayDateInputValue();
  dataApontamento.min = canCurrentApontamentoUseYesterdayDate() && canUseYesterdayDate()
    ? getYesterdayDateInputValue()
    : today;
  dataApontamento.max = today;
}

function isAllowedApontamentoDate(dateValue) {
  if (!dateValue || isAdminUser()) return true;

  const today = getTodayDateInputValue();
  if (dateValue === today) return true;

  return canCurrentApontamentoUseYesterdayDate()
    && canUseYesterdayDate()
    && dateValue === getYesterdayDateInputValue();
}

function validateApontamentoDate({ normalizeValue = false } = {}) {
  showDateValidationMessage("");

  if (!dataApontamento || isAllowedApontamentoDate(dataApontamento.value)) {
    return true;
  }

  if (normalizeValue) {
    dataApontamento.value = getTodayDateInputValue();
    updateApontamentoDateLimits();

    if (isAllowedApontamentoDate(dataApontamento.value)) {
      return true;
    }
  }

  showDateValidationMessage("Nao e possivel apontar.");
  return false;
}

function hasBlockedApontamentoRows(rows = []) {
  return rows.some((row) => !isAllowedApontamentoDate(row.data_iso || dataApontamento.value || ""));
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

function safeWriteStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Nao foi possivel salvar ${key} no armazenamento local.`, error);
  }
}

function clearStorageKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.error(`Nao foi possivel limpar ${key} do armazenamento local.`, error);
  }
}

function setActiveView(viewName) {
  if (!canAccessView(viewName)) {
    viewName = getDefaultAllowedView();
  }

  appViews.forEach((view) => {
    view.hidden = view.dataset.view !== viewName;
  });

  appViewButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.viewTarget === viewName);
  });
}

function getCurrentPermissions() {
  const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
  const role = normalizeUserRole(savedSession?.role || "");

  if (role === "admin") {
    return ALL_PERMISSIONS;
  }

  return getEffectivePermissions(role, savedSession?.permissions);
}

function canAccessView(viewName) {
  const permissionByView = {
    apontamento: "apontamento",
    cadastros: "atualizar_ativos",
    usuarios: "gestao_usuarios",
    relatorios: "relatorios",
    grafico: "grafico"
  };

  return getCurrentPermissions().includes(permissionByView[viewName] || viewName);
}

function getDefaultAllowedView() {
  if (canAccessView("apontamento")) return "apontamento";
  if (canAccessView("cadastros")) return "cadastros";
  if (canAccessView("usuarios")) return "usuarios";
  if (canAccessView("relatorios")) return "relatorios";
  if (canAccessView("grafico")) return "grafico";
  return "apontamento";
}

function applyPermissionVisibility() {
  appViewButtons.forEach((button) => {
    button.hidden = !canAccessView(button.dataset.viewTarget);
  });

  setActiveView(getDefaultAllowedView());
}

function hasSupabaseConfig() {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    !SUPABASE_ANON_KEY.includes("COLE_AQUI")
  );
}

function getAppSessionToken() {
  const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
  return (savedSession?.sessionToken || "").toString();
}

const SUPABASE_REQUEST_TIMEOUT_MS = 20000;

// Sessao expirada/invalida: limpa o estado local e volta ao login uma unica vez.
function handleSessionExpired() {
  if (sessionExpiredHandled || logoutInProgress) {
    return;
  }
  sessionExpiredHandled = true;
  try {
    clearStorageKey(AUTH_SESSION_STORAGE_KEY);
  } catch (error) {
    /* ignora falha de storage */
  }
  window.location.href = LOGIN_PAGE_URL;
}

async function supabaseRequest(path, options = {}) {
  if (!hasSupabaseConfig()) {
    throw new Error("missing-supabase-config");
  }

  const sessionToken = getAppSessionToken();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), SUPABASE_REQUEST_TIMEOUT_MS);

  let response;
  let responseText;
  try {
    response = await fetch(`${SUPABASE_REST_URL}/${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        ...(sessionToken ? { "x-app-session-token": sessionToken } : {}),
        ...(options.headers || {})
      }
    });
    responseText = await response.text();
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutError = new Error("request-timeout");
      timeoutError.details = "request-timeout";
      throw timeoutError;
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const detail = responseText || "";
    // So derruba a sessao quando havia token e o servidor recusou por auth/sessao,
    // nunca por erro de validacao (ex.: senha atual incorreta retorna 400).
    if (
      sessionToken &&
      (response.status === 401 ||
        response.status === 403 ||
        detail.includes("permission-denied") ||
        detail.includes("JWT"))
    ) {
      handleSessionExpired();
    }
    const error = new Error(detail || `supabase-http-${response.status}`);
    error.status = response.status;
    error.details = detail;
    throw error;
  }

  if (response.status === 204 || !responseText) {
    return null;
  }

  return JSON.parse(responseText);
}

function setHistoryStatus(message) {
  if (historyStatus) {
    historyStatus.textContent = message;
  }
}

function setFinalizarLoadingState(isLoading) {
  if (!finalizarApontamentoBtn) return;
  finalizarApontamentoBtn.disabled = isLoading;
}

function updateResponsavelDisplay(value = "") {
  if (responsavelDisplay) {
    responsavelDisplay.value = value;
  }
}

function formatPersonNamePart(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function buildResponsavelNameFromEmail(email = "") {
  const localPart = (email.split("@")[0] || "").trim();

  if (!localPart) {
    return "";
  }

  return localPart
    .split(".")
    .filter(Boolean)
    .map(formatPersonNamePart)
    .join(" ");
}

function buildResponsavelNameFromLogin(login = "") {
  return buildResponsavelNameFromEmail(login);
}

function syncResponsavelDisplayFromSession() {
  const authSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
  const responsavelValue =
    (authSession?.responsavelName || "").trim() ||
    buildResponsavelNameFromEmail(authSession?.email || "") ||
    (authSession?.email || "").trim() ||
    getCurrentResponsavelName();

  updateResponsavelDisplay(responsavelValue);
  return responsavelValue;
}

function getCurrentResponsavelName() {
  const displayValue = (responsavelDisplay?.value || "").trim();
  if (displayValue) {
    return displayValue;
  }

  const memoryResponsavelName = (currentAuthenticatedUser?.responsavelName || "").trim();

  if (memoryResponsavelName) {
    return memoryResponsavelName;
  }

  const authSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
  const savedResponsavelName = (authSession?.responsavelName || "").trim();

  if (savedResponsavelName) {
    return savedResponsavelName;
  }

  const email = (authSession?.email || "").trim();
  const formattedEmailName = buildResponsavelNameFromEmail(email);

  if (formattedEmailName) {
    return formattedEmailName;
  }

  return email || (sessionUserLabel?.textContent || "").trim();
}

function updateNameInputsState() {
  const placeholder = getNameInputPlaceholder();

  if (activeNameOptions) {
    activeNameOptions.innerHTML = nomesAtivos
      .map((nome) => `<option value="${escapeHtml(nome)}"></option>`)
      .join("");
  }

  document.querySelectorAll(".name-suggest-input").forEach((input) => {
    if (!input.value.trim()) {
      input.placeholder = placeholder;
    }
  });

  if (activeSuggestionInput && document.activeElement === activeSuggestionInput) {
    renderSuggestionPanel(activeSuggestionInput);
  }
}

function getNameInputPlaceholder() {
  if (activeNamesLoadState === "loading") {
    return "Carregando nomes do Supabase...";
  }

  if (activeNamesLoadState === "success" && nomesAtivos.length > 0) {
    return "Digite para buscar um nome";
  }

  return "Preencha o nome";
}

function setAuthenticatedUser(user, options = {}) {
  const {
    redirectToLogin = false
  } = options;

  if (user) {
    if (floatingChangePasswordButton) {
      floatingChangePasswordButton.hidden = false;
    }
    if (floatingLogoutButton) {
      floatingLogoutButton.hidden = false;
    }
    const email = user.email || "";
    const responsavelName = user.responsavelName || buildResponsavelNameFromEmail(email) || email.trim() || "";
    const role = normalizeUserRole(user.role || "lider");
    const permissions = role === "admin"
      ? ALL_PERMISSIONS
      : getEffectivePermissions(role, user.permissions);

    currentAuthenticatedUser = {
      ...user,
      email,
      responsavelName,
      permissions,
      role
    };

    sessionUserLabel.textContent = email || user.name || "Usuario autenticado";
    updateResponsavelDisplay(responsavelName || email);
    safeWriteStorage(AUTH_SESSION_STORAGE_KEY, {
      ...currentAuthenticatedUser,
      email,
      responsavelName,
      permissions: currentAuthenticatedUser.permissions,
      role: currentAuthenticatedUser.role
    });
    applyPermissionVisibility();
    return;
  }

  currentAuthenticatedUser = null;
  if (floatingChangePasswordButton) {
    floatingChangePasswordButton.hidden = true;
  }
  if (floatingLogoutButton) {
    floatingLogoutButton.hidden = true;
  }
  sessionUserLabel.textContent = "Nao autenticado";
  updateResponsavelDisplay("");
  clearStorageKey(AUTH_SESSION_STORAGE_KEY);

  if (redirectToLogin) {
    window.location.href = LOGIN_PAGE_URL;
  }
}

async function signOutSupabaseSession() {
  if (!getAppSessionToken()) {
    return;
  }

  await supabaseRequest("rpc/revoke_app_session", {
    method: "POST",
    body: JSON.stringify({})
  });
}

async function handleLogout() {
  logoutInProgress = true;

  if (floatingLogoutButton) {
    floatingLogoutButton.disabled = true;
    floatingLogoutButton.textContent = "Saindo...";
  }

  closeAllSuggestionPanels();
  window.clearTimeout(autoSaveTimer);

  try {
    await signOutSupabaseSession();
  } catch (error) {
    console.error("Falha ao encerrar sessao do Supabase.", error);
  } finally {
    setAuthenticatedUser(null);
    logoutInProgress = false;
    if (floatingLogoutButton) {
      floatingLogoutButton.disabled = false;
      floatingLogoutButton.textContent = "Sair da conta";
    }
    window.location.href = LOGIN_PAGE_URL;
  }
}

function initializeAuthState() {
  const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);

  if (savedSession) {
    setAuthenticatedUser(savedSession);
    syncResponsavelDisplayFromSession();
    restoreLastSession();
  } else {
    setAuthenticatedUser(null, { redirectToLogin: true });
  }
}

function isRevisaoDobra() {
  return celula.value === "Revisao/Dobra";
}

function isAcessorio() {
  return celula.value === "Acessorio";
}

function isMaquinaAutomatica() {
  return celula.value === "Máquina Automatica";
}

function requiresSegmentSelection() {
  return !isRevisaoDobra() && !isAcessorio() && !isMaquinaAutomatica();
}

function normalizeText(value) {
  return (value || "")
    .toString()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function escapeHtml(value) {
  return (value || "")
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDecimal(value, digits = 1) {
  const numericValue = Number(value || 0);
  return numericValue.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function formatProjectionValue(value) {
  const numericValue = Number(value || 0);

  return numericValue.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    useGrouping: false
  });
}

function parseHoursInput(value) {
  const normalizedValue = (value || "").toString().replace(",", ".").trim();
  const parsedValue = Number(normalizedValue);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function getProcessMetaByName(processName) {
  return processMetas.find((item) => item.processo === processName) || null;
}

function buildProjectionRowsMarkup() {
  const optionsMarkup = processMetas.length === 0
    ? '<option value="">Carregando processos...</option>'
    : ['<option value="">Selecione o processo</option>']
      .concat(processMetas.map((item) => `<option value="${escapeHtml(item.processo)}">${escapeHtml(item.processo)}</option>`))
      .join("");

  return Array.from({ length: PROJECTION_ROW_COUNT }, (_, index) => `
    <div class="projection-table-row" data-projection-row="${index}">
      <select class="projection-process-select" aria-label="Processo ${index + 1}">
        ${optionsMarkup}
      </select>
      <div class="projection-readonly" data-field="metaHora">-</div>
      <input
        type="number"
        class="projection-hours-input"
        data-field="horas"
        min="0"
        max="${MAX_PROJECTION_HOURS}"
        step="0.1"
        placeholder="0,0"
        aria-label="Horas trabalhadas ${index + 1}"
      >
      <div class="projection-readonly" data-field="metaDia">-</div>
      <div class="projection-row-note" data-field="setor"></div>
    </div>
  `).join("");
}

function renderProjectionCalculator() {
  if (!projectionTableBody) return;
  projectionTableBody.innerHTML = buildProjectionRowsMarkup();
  updateProjectionSummary();
}

function updateProjectionRow(row) {
  if (!row) return;

  const processSelect = row.querySelector(".projection-process-select");
  const hoursInput = row.querySelector(".projection-hours-input");
  const metaHoraField = row.querySelector('[data-field="metaHora"]');
  const metaDiaField = row.querySelector('[data-field="metaDia"]');
  const setorField = row.querySelector('[data-field="setor"]');
  const selectedMeta = getProcessMetaByName(processSelect?.value || "");
  const workedHours = Math.min(parseHoursInput(hoursInput?.value), MAX_PROJECTION_HOURS);

  if (hoursInput && hoursInput.value !== "" && parseHoursInput(hoursInput.value) > MAX_PROJECTION_HOURS) {
    hoursInput.value = MAX_PROJECTION_HOURS.toFixed(1);
  }

  if (!selectedMeta) {
    if (metaHoraField) metaHoraField.textContent = "-";
    if (metaDiaField) metaDiaField.textContent = "-";
    if (setorField) setorField.textContent = "";
    return;
  }

  const metaDia = selectedMeta.metaHora * workedHours;

  if (metaHoraField) metaHoraField.textContent = formatProjectionValue(selectedMeta.metaHora);
  if (metaDiaField) metaDiaField.textContent = formatProjectionValue(metaDia);
  if (setorField) setorField.textContent = selectedMeta.setor ? `Setor: ${selectedMeta.setor}` : "";
}

function updateProjectionSummary() {
  if (!projectionTableBody || !projectionHoursTotal || !projectionHoursStatus || !projectionMetaTotal) return;

  const totalHours = Array.from(projectionTableBody.querySelectorAll(".projection-hours-input"))
    .reduce((sum, input) => sum + parseHoursInput(input.value), 0);
  const totalMetaDia = Array.from(projectionTableBody.querySelectorAll('[data-field="metaDia"]'))
    .reduce((sum, field) => sum + parseHoursInput(field.textContent), 0);

  projectionHoursTotal.textContent = `${formatDecimal(totalHours, 1)} / ${formatDecimal(MAX_PROJECTION_HOURS, 1)}`;
  projectionMetaTotal.textContent = formatProjectionValue(totalMetaDia);
  projectionHoursTotal.className = "";
  projectionMetaTotal.className = "";
  projectionHoursStatus.className = "";

  const difference = Number((MAX_PROJECTION_HOURS - totalHours).toFixed(1));

  if (totalHours === 0) {
    projectionHoursStatus.textContent = "Informe as horas trabalhadas.";
    return;
  }

  if (difference > 0) {
    projectionHoursTotal.classList.add("is-warning");
    projectionHoursStatus.classList.add("is-warning");
    projectionHoursStatus.textContent = `Faltam ${formatDecimal(difference, 1)} horas para atingir 8,8.`;
    return;
  }

  if (difference < 0) {
    projectionHoursTotal.classList.add("is-danger");
    projectionMetaTotal.classList.add("is-danger");
    projectionHoursStatus.classList.add("is-danger");
    projectionMetaTotal.textContent = "Limite de horas excedido";
    projectionHoursStatus.textContent = `Passou ${formatDecimal(Math.abs(difference), 1)} horas do limite de 8,8.`;
    return;
  }

  projectionHoursTotal.classList.add("is-success");
  projectionMetaTotal.classList.add("is-success");
  projectionHoursStatus.classList.add("is-success");
  projectionHoursStatus.textContent = "Carga horaria completa em 8,8 horas.";
}

function setMetasStatus(message, type = "") {
  if (!metasStatus) return;
  metasStatus.textContent = message;
  metasStatus.classList.toggle("is-error", type === "error");
  metasStatus.classList.toggle("is-success", type === "success");
}

function renderMetasTable() {
  if (!metasTableBody) return;

  if (processMetas.length === 0) {
    metasTableBody.innerHTML = `
      <tr>
        <td colspan="5">Nenhuma meta cadastrada.</td>
      </tr>
    `;
    return;
  }

  const searchTerm = (metaSearchInput?.value || "").trim().toLowerCase();
  const visibleMetas = processMetas
    .map((meta, index) => ({ ...meta, originalIndex: index }))
    .filter((meta) => {
      if (!searchTerm) return true;
      return `${meta.setor || ""} ${meta.processo || ""}`.toLowerCase().includes(searchTerm);
    });

  if (visibleMetas.length === 0) {
    metasTableBody.innerHTML = `
      <tr>
        <td colspan="5">Nenhuma meta encontrada para a pesquisa.</td>
      </tr>
    `;
    return;
  }

  metasTableBody.innerHTML = visibleMetas.map((meta) => `
    <tr>
      <td>${escapeHtml(meta.setor || "")}</td>
      <td><strong>${escapeHtml(meta.processo || "")}</strong></td>
      <td>${escapeHtml(formatDecimal(meta.metaHora || 0, 1))}</td>
      <td>${escapeHtml(formatDecimal(meta.metaDia || ((meta.metaHora || 0) * MAX_PROJECTION_HOURS), 1))}</td>
      <td><button class="btn btn-secondary btn-small" type="button" data-edit-meta="${meta.originalIndex}">Editar</button></td>
    </tr>
  `).join("");
}

function resetMetaForm() {
  editingMetaKey = null;
  if (metaSetorInput) metaSetorInput.value = "";
  if (metaProcessoInput) metaProcessoInput.value = "";
  if (metaHoraInput) metaHoraInput.value = "";
  if (metaDiaInput) metaDiaInput.value = "";
  if (saveMetaButton) saveMetaButton.textContent = "Salvar meta";
  if (metaEditorTitle) metaEditorTitle.textContent = "Nova meta";
  if (metaEditorCard) metaEditorCard.hidden = true;
}

function openMetaCreateCard() {
  resetMetaForm();
  if (metaEditorCard) metaEditorCard.hidden = false;
  if (metaEditorTitle) metaEditorTitle.textContent = "Nova meta";
  if (saveMetaButton) saveMetaButton.textContent = "Salvar meta";
  setMetasStatus("Preencha os dados para cadastrar uma nova meta.", "");
  metaSetorInput?.focus();
  metaEditorCard?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function openMetaEdit(index) {
  const meta = processMetas[Number(index)];
  if (!meta) return;

  editingMetaKey = {
    setor: meta.setor,
    processo: meta.processo
  };

  if (metaSetorInput) metaSetorInput.value = meta.setor || "";
  if (metaProcessoInput) metaProcessoInput.value = meta.processo || "";
  if (metaHoraInput) metaHoraInput.value = meta.metaHora || "";
  if (metaDiaInput) metaDiaInput.value = meta.metaDia || "";
  if (metaEditorCard) metaEditorCard.hidden = false;
  if (metaEditorTitle) metaEditorTitle.textContent = "Editar meta";
  if (saveMetaButton) saveMetaButton.textContent = "Atualizar meta";
  setMetasStatus(`Editando meta: ${meta.processo}`, "");
  metaSetorInput?.focus();
  metaEditorCard?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function getMetaFormPayload() {
  const setor = (metaSetorInput?.value || "").trim();
  const processo = (metaProcessoInput?.value || "").trim();
  const metaHora = parseHoursInput(metaHoraInput?.value || "");
  const metaDia = parseHoursInput(metaDiaInput?.value || "") || (metaHora * MAX_PROJECTION_HOURS);

  if (!setor || !processo || !metaHora) {
    return null;
  }

  return {
    setor,
    processo,
    meta_hora: metaHora,
    meta_dia: metaDia
  };
}

async function saveMetaFromForm() {
  const payload = getMetaFormPayload();

  if (!payload) {
    setMetasStatus("Preencha setor, processo e meta/hora antes de salvar.", "error");
    return;
  }

  try {
    setMetasStatus("Salvando meta...");

    if (editingMetaKey) {
      await supabaseRequest(
        `metas_processos?setor=eq.${encodeURIComponent(editingMetaKey.setor)}&processo=eq.${encodeURIComponent(editingMetaKey.processo)}`,
        {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify(payload)
        }
      );
    } else {
      await supabaseRequest("metas_processos?on_conflict=setor,processo", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(payload)
      });
    }

    resetMetaForm();
    await loadProcessMetas();
    setMetasStatus("Meta salva com sucesso.", "success");
  } catch (error) {
    console.error("Nao foi possivel salvar a meta.", error);
    setMetasStatus(getFriendlySupabaseError(error), "error");
  }
}

async function loadProcessMetas() {
  try {
    const rows = await supabaseRequest("metas_processos?select=setor,processo,meta_hora,meta_dia&order=processo.asc");

    processMetas = (rows || [])
      .map((row) => ({
        setor: (row.setor || "").toString().trim(),
        processo: (row.processo || "").toString().trim(),
        metaHora: Number(row.meta_hora || 0),
        metaDia: Number(row.meta_dia || 0)
      }))
      .filter((item) => item.processo && Number.isFinite(item.metaHora) && item.metaHora > 0);
  } catch (error) {
    if (error.message === "missing-supabase-config") {
      console.warn("Configure a SUPABASE_ANON_KEY para carregar metas pelo Supabase.");
    } else {
      console.error("Nao foi possivel carregar as metas do Supabase.", error);
    }

    processMetas = [];
  } finally {
    renderProjectionCalculator();
    renderMetasTable();
  }
}

function toggleProjectionCalculator(forceOpen) {
  if (!projectionCalculator) return;

  const shouldOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : projectionCalculator.hidden;

  projectionCalculator.hidden = !shouldOpen;

  if (shouldOpen) {
    setProjectionCalculatorMinimized(false);
    window.requestAnimationFrame(() => {
      ensureProjectionCalculatorPosition();
    });
  }
}

function setProjectionCalculatorMinimized(isMinimized) {
  if (!projectionCalculator) return;

  projectionCalculator.classList.toggle("is-minimized", isMinimized);

  if (projectionCalculatorMinimize) {
    projectionCalculatorMinimize.textContent = isMinimized ? "+" : "-";
    projectionCalculatorMinimize.setAttribute(
      "aria-label",
      isMinimized ? "Restaurar calculadora" : "Minimizar calculadora"
    );
  }

  window.requestAnimationFrame(() => {
    ensureProjectionCalculatorPosition();
  });
}

function toggleProjectionCalculatorMinimized() {
  if (!projectionCalculator || projectionCalculator.hidden) return;
  setProjectionCalculatorMinimized(!projectionCalculator.classList.contains("is-minimized"));
}

function clampProjectionCalculatorPosition(left, top) {
  if (!projectionCalculator) {
    return { left, top };
  }

  const margin = 12;
  const width = projectionCalculator.offsetWidth || 0;
  const height = projectionCalculator.offsetHeight || 0;
  const maxLeft = Math.max(margin, window.innerWidth - width - margin);
  const maxTop = Math.max(margin, window.innerHeight - height - margin);

  return {
    left: Math.min(Math.max(margin, left), maxLeft),
    top: Math.min(Math.max(margin, top), maxTop)
  };
}

function setProjectionCalculatorPosition(left, top) {
  if (!projectionCalculator) return;

  const clampedPosition = clampProjectionCalculatorPosition(left, top);
  projectionCalculator.style.left = `${clampedPosition.left}px`;
  projectionCalculator.style.top = `${clampedPosition.top}px`;
  projectionCalculator.style.right = "auto";
  projectionCalculator.dataset.positioned = "true";
}

function ensureProjectionCalculatorPosition() {
  if (!projectionCalculator || projectionCalculator.hidden) return;

  if (projectionCalculator.dataset.positioned === "true") {
    const currentLeft = parseFloat(projectionCalculator.style.left || "0");
    const currentTop = parseFloat(projectionCalculator.style.top || "0");
    setProjectionCalculatorPosition(currentLeft, currentTop);
    return;
  }

  const rect = projectionCalculator.getBoundingClientRect();
  const defaultLeft = window.innerWidth - rect.width - 20;
  setProjectionCalculatorPosition(defaultLeft, 20);
}

function handleProjectionDragStart(event) {
  if (!projectionCalculator || !projectionCalculatorHeader) return;
  if (event.target.closest("button, input, select, textarea")) return;

  ensureProjectionCalculatorPosition();

  projectionDragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originLeft: parseFloat(projectionCalculator.style.left || "0"),
    originTop: parseFloat(projectionCalculator.style.top || "0")
  };

  projectionCalculator.classList.add("is-dragging");
  projectionCalculatorHeader.setPointerCapture?.(event.pointerId);
  event.preventDefault();
}

function handleProjectionDragMove(event) {
  if (!projectionDragState || !projectionCalculator) return;
  if (event.pointerId !== projectionDragState.pointerId) return;

  const nextLeft = projectionDragState.originLeft + (event.clientX - projectionDragState.startX);
  const nextTop = projectionDragState.originTop + (event.clientY - projectionDragState.startY);
  setProjectionCalculatorPosition(nextLeft, nextTop);
}

function handleProjectionDragEnd(event) {
  if (!projectionDragState) return;
  if (typeof event.pointerId !== "undefined" && event.pointerId !== projectionDragState.pointerId) return;

  projectionCalculator?.classList.remove("is-dragging");
  projectionCalculatorHeader?.releasePointerCapture?.(projectionDragState.pointerId);
  projectionDragState = null;
}

function buildReviewSummary(rows) {
  const groupedRows = rows.reduce((accumulator, row) => {
    const key = row.celula || "Sem celula";

    if (!accumulator[key]) {
      accumulator[key] = [];
    }

    accumulator[key].push(row);
    return accumulator;
  }, {});

  return Object.entries(groupedRows)
    .map(([cellLabel, cellRows]) => `
      <section class="review-group">
        <h3>${escapeHtml(cellLabel)}</h3>
        <div class="review-table">
          ${cellRows.map((row) => `
            <article class="review-row${(row.metaDia || row.producaoDia) ? " review-row-acessorio" : ""}">
              <div>
                <strong>Setor</strong>
                <span>${escapeHtml(row.setor || "-")}</span>
              </div>
              <div>
                <strong>Nome</strong>
                <span>${escapeHtml(row.nome || "-")}</span>
              </div>
              ${(row.metaDia || row.producaoDia) ? `
                <div>
                  <strong>Meta/dia</strong>
                  <span>${escapeHtml(row.metaDia || "-")}</span>
                </div>
                <div>
                  <strong>Producao/dia</strong>
                  <span>${escapeHtml(row.producaoDia || "-")}</span>
                </div>
              ` : ""}
              <div>
                <strong>Observacao</strong>
                <span>${escapeHtml(row.observacao || "-")}</span>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
    `)
    .join("");
}

function openReviewModal(rows) {
  pendingReviewRows = rows.slice();

  const segmentoLabel = requiresSegmentSelection()
    ? (segmentTemplates[segmento.value]?.label || "-")
    : "Nao se aplica";

  if (reviewMeta) {
    reviewMeta.innerHTML = `
      <article class="review-meta-item">
        <strong>Data</strong>
        <span>${escapeHtml(formatDate(dataApontamento.value))}</span>
      </article>
      <article class="review-meta-item">
        <strong>Celula</strong>
        <span>${escapeHtml(celula.value || "-")}</span>
      </article>
      <article class="review-meta-item">
        <strong>Segmento</strong>
        <span>${escapeHtml(segmentoLabel)}</span>
      </article>
      <article class="review-meta-item">
        <strong>Responsavel</strong>
        <span>${escapeHtml(getCurrentResponsavelName() || "-")}</span>
      </article>
    `;
  }

  if (reviewList) {
    reviewList.innerHTML = buildReviewSummary(rows);
  }

  if (reviewModal) {
    reviewModal.hidden = false;
  }

  if (reviewConfirmButton) {
    reviewConfirmButton.disabled = false;
    reviewConfirmButton.textContent = "Confirmar e enviar";
  }
}

function closeReviewModal() {
  pendingReviewRows = [];

  if (reviewModal) {
    reviewModal.hidden = true;
  }
}

async function submitReviewedApontamento(rows) {
  if (!validateApontamentoDate() || hasBlockedApontamentoRows(rows)) {
    showDateValidationMessage("Nao e possivel apontar.");
    window.alert("Nao e possivel enviar.");
    return;
  }

  if (!confirmAdminInactiveCollaborators(rows)) {
    return;
  }

  setFinalizarLoadingState(true);

  if (reviewConfirmButton) {
    reviewConfirmButton.disabled = true;
    reviewConfirmButton.textContent = "Enviando...";
  }

  try {
    await sendRowsToSupabase(rows);
    saveHistorySnapshot({ silent: true });
    closeReviewModal();
    await showAppNotification("Enviado!");
    await handleLogout();
  } catch (error) {
    if (error.message === "blocked-apontamento-date") {
      showDateValidationMessage("Nao e possivel apontar.");
      window.alert("Nao e possivel enviar.");
      return;
    }

    if (error.message === "missing-supabase-config") {
      downloadCsv(rows);
      saveHistorySnapshot({ silent: true });
      closeReviewModal();
      window.alert("A coleta dos dados ficou pronta, mas ainda falta colar a SUPABASE_ANON_KEY no arquivo js/script.js. Por enquanto, baixei um CSV com os dados.");
      return;
    }

    console.error("Falha ao enviar o apontamento para o Supabase.", error);
    window.alert("Nao foi possivel enviar para o Supabase. Confira a chave anon e a tabela apontamentos.");
  } finally {
    setFinalizarLoadingState(false);

    if (reviewConfirmButton) {
      reviewConfirmButton.disabled = false;
      reviewConfirmButton.textContent = "Confirmar e enviar";
    }
  }
}

function isExactActiveName(value) {
  if (nomesAtivos.length === 0 || activeNamesLoadState !== "success") {
    return true;
  }

  const normalizedValue = normalizeText(value);
  return nomesAtivos.some((nome) => normalizeText(nome) === normalizedValue);
}

function isActiveCollaboratorRecord(record) {
  return record?.ativo === true && normalizeText(record?.status) === ACTIVE_STATUS;
}

function getCollaboratorRecordByName(name) {
  return colaboradoresPorNome.get(normalizeText(name)) || null;
}

function getCollaboratorStatusReason(name) {
  const record = getCollaboratorRecordByName(name);

  if (!record || isActiveCollaboratorRecord(record)) {
    return "";
  }

  const reasons = [];

  if (record.ativo !== true) {
    reasons.push("cadastro inativo");
  }

  if (normalizeText(record.status) !== ACTIVE_STATUS) {
    reasons.push(`status ${record.status || "sem status"}`);
  }

  return reasons.join(" e ");
}

function updateNameStatusWarning(input) {
  if (!input) return;

  const warning = input.closest(".name-field")?.querySelector(".name-status-warning");

  if (!warning) return;

  const reason = isAdminUser() ? getCollaboratorStatusReason(input.value) : "";
  warning.textContent = reason ? `Atenção: ${reason}` : "";
  warning.hidden = !reason;
}

function confirmAdminInactiveCollaborators(rows = []) {
  if (!isAdminUser()) return true;

  const warnings = [];
  const seenNames = new Set();

  rows.forEach((row) => {
    const name = (row.nome || "").trim();
    const normalizedName = normalizeText(name);

    if (!name || seenNames.has(normalizedName)) return;

    const reason = getCollaboratorStatusReason(name);

    if (!reason) return;

    seenNames.add(normalizedName);
    warnings.push(`${name}: ${reason}`);
  });

  if (warnings.length === 0) return true;

  return window.confirm(`Atencao: voce esta apontando colaborador(es) fora do status ATIVO:\n\n${warnings.join("\n")}\n\nDeseja enviar mesmo assim?`);
}

function processActiveNames(rows) {
  const adminUser = isAdminUser();
  colaboradoresPorNome = new Map();

  const validRows = rows
    .filter((row) => /^\d+$/.test((row.cod_func || "").toString().trim()))
    .filter((row) => normalizeText(row.colaborador) !== "ambbag")
    .filter((row) => (row.colaborador || "").toString().trim())
    .filter((row) => adminUser || isActiveCollaboratorRecord(row));

  validRows.forEach((row) => {
    const name = (row.colaborador || "").toString().trim();
    const normalizedName = normalizeText(name);
    const currentRecord = colaboradoresPorNome.get(normalizedName);

    if (!currentRecord || (!isActiveCollaboratorRecord(currentRecord) && isActiveCollaboratorRecord(row))) {
      colaboradoresPorNome.set(normalizedName, {
        ...row,
        colaborador: name
      });
    }
  });

  nomesAtivos = validRows
    .map((row) => (row.colaborador || "").toString().trim())
    .filter((value, index, array) => array.indexOf(value) === index)
    .sort((first, second) => first.localeCompare(second, "pt-BR"));

  activeNamesLoadState = "success";
  updateNameInputsState();
}

async function loadActiveNames() {
  activeNamesLoadState = "loading";
  nomesAtivos = [];
  colaboradoresPorNome = new Map();
  clearStorageKey(ACTIVE_NAMES_CACHE_KEY);
  updateNameInputsState();

  try {
    const collaboratorsQuery = isAdminUser()
      ? "cadastros_colaboradores?select=cod_func,colaborador,status,ativo&order=colaborador.asc"
      : "cadastros_colaboradores?select=cod_func,colaborador,status,ativo&ativo=eq.true&status=eq.ATIVO&order=colaborador.asc";
    const rows = await supabaseRequest(
      collaboratorsQuery
    );

    processActiveNames(rows || []);

    if (nomesAtivos.length === 0) {
      console.warn("Nenhum colaborador ativo foi carregado do Supabase.");
    }
  } catch (error) {
    activeNamesLoadState = "error";
    nomesAtivos = [];
    colaboradoresPorNome = new Map();
    updateNameInputsState();

    if (error.message === "missing-supabase-config") {
      console.warn("Configure a SUPABASE_ANON_KEY para carregar colaboradores pelo Supabase.");
      return;
    }

    console.error("Nao foi possivel processar os nomes ativos do Supabase.", error);
  }
}

function setCadastroImportStatus(message, type = "") {
  if (!cadastroImportStatus) return;
  cadastroImportStatus.textContent = message;
  cadastroImportStatus.classList.toggle("is-error", type === "error");
  cadastroImportStatus.classList.toggle("is-success", type === "success");
}

function setCadastroDirectoryStatus(message, type = "") {
  if (!cadastroDirectoryStatusText) return;
  cadastroDirectoryStatusText.textContent = message;
  cadastroDirectoryStatusText.classList.toggle("is-error", type === "error");
  cadastroDirectoryStatusText.classList.toggle("is-success", type === "success");
}

function getUniqueCadastroValues(key) {
  return [...new Set(
    cadastroDirectoryRows
      .map((row) => (row[key] || "").toString().trim())
      .filter(Boolean)
  )].sort((first, second) => first.localeCompare(second, "pt-BR"));
}

function renderCadastroFilterOptions(selectElement, values, defaultLabel) {
  if (!selectElement) return;

  const currentValue = selectElement.value;
  selectElement.innerHTML = [
    `<option value="">${defaultLabel}</option>`,
    ...values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
  ].join("");

  if (values.includes(currentValue)) {
    selectElement.value = currentValue;
  }
}

function updateCadastroDirectoryFilters() {
  renderCadastroFilterOptions(cadastroDirectoryStatus, getUniqueCadastroValues("status"), "Todos os status");
  renderCadastroFilterOptions(cadastroDirectoryDepartamento, getUniqueCadastroValues("departamento"), "Todos os departamentos");
  renderCadastroFilterOptions(cadastroDirectorySecao, getUniqueCadastroValues("secao"), "Todas as secoes");
}

function getFilteredCadastroDirectoryRows() {
  const query = normalizeText(cadastroDirectorySearch?.value || "");
  const selectedStatus = cadastroDirectoryStatus?.value || "";
  const selectedDepartamento = cadastroDirectoryDepartamento?.value || "";
  const selectedSecao = cadastroDirectorySecao?.value || "";

  return cadastroDirectoryRows.filter((row) => {
    const matchesQuery = !query
      || normalizeText(row.colaborador).includes(query)
      || normalizeText(row.cod_func).includes(query);
    const matchesStatus = !selectedStatus || row.status === selectedStatus;
    const matchesDepartamento = !selectedDepartamento || row.departamento === selectedDepartamento;
    const matchesSecao = !selectedSecao || row.secao === selectedSecao;

    return matchesQuery && matchesStatus && matchesDepartamento && matchesSecao;
  });
}

function renderCadastroDirectory() {
  if (!cadastroDirectoryTableBody) return;

  const rows = getFilteredCadastroDirectoryRows();

  if (rows.length === 0) {
    cadastroDirectoryTableBody.innerHTML = `
      <tr>
        <td colspan="5">Nenhum cadastro encontrado.</td>
      </tr>
    `;
    setCadastroDirectoryStatus(cadastroDirectoryRows.length ? "Nenhum cadastro corresponde aos filtros." : "Nenhum cadastro carregado.");
    return;
  }

  cadastroDirectoryTableBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.cod_func || "-")}</td>
      <td><strong>${escapeHtml(row.colaborador || "-")}</strong></td>
      <td>${escapeHtml(row.status || "-")}</td>
      <td>${escapeHtml(row.departamento || "-")}</td>
      <td>${escapeHtml(row.secao || "-")}</td>
    </tr>
  `).join("");

  setCadastroDirectoryStatus(`${rows.length} de ${cadastroDirectoryRows.length} cadastro(s) exibido(s).`, "success");
}

async function loadCadastroDirectory() {
  if (!cadastroDirectoryTableBody) return;

  setCadastroDirectoryStatus("Carregando cadastros...");

  if (reloadCadastroDirectoryButton) {
    reloadCadastroDirectoryButton.disabled = true;
  }

  try {
    const rows = await supabaseRequest(
      "cadastros_colaboradores?select=cod_func,colaborador,status,departamento,secao&order=colaborador.asc"
    );

    cadastroDirectoryRows = (rows || []).map((row) => ({
      cod_func: (row.cod_func || "").toString().trim(),
      colaborador: (row.colaborador || "").toString().trim(),
      status: (row.status || "").toString().trim(),
      departamento: (row.departamento || "").toString().trim(),
      secao: (row.secao || "").toString().trim()
    }));

    updateCadastroDirectoryFilters();
    renderCadastroDirectory();
  } catch (error) {
    console.error("Nao foi possivel carregar a consulta de cadastros.", error);
    cadastroDirectoryRows = [];
    updateCadastroDirectoryFilters();
    renderCadastroDirectory();
    setCadastroDirectoryStatus(getFriendlySupabaseError(error), "error");
  } finally {
    if (reloadCadastroDirectoryButton) {
      reloadCadastroDirectoryButton.disabled = false;
    }
  }
}

function setUserAdminStatus(message, type = "") {
  if (!userAdminStatus) return;
  userAdminStatus.textContent = message;
  userAdminStatus.classList.toggle("is-error", type === "error");
  userAdminStatus.classList.toggle("is-success", type === "success");
}

function setChangePasswordStatus(message, type = "") {
  if (!changePasswordStatus) return;
  changePasswordStatus.textContent = message;
  changePasswordStatus.classList.toggle("is-error", type === "error");
  changePasswordStatus.classList.toggle("is-success", type === "success");
}

function resetChangePasswordForm() {
  if (currentPasswordInput) currentPasswordInput.value = "";
  if (newPasswordInput) newPasswordInput.value = "";
  if (confirmNewPasswordInput) confirmNewPasswordInput.value = "";
  setChangePasswordStatus("Preencha os campos para alterar sua senha.");
}

function openChangePasswordModal() {
  if (!changePasswordModal) return;
  resetChangePasswordForm();
  changePasswordModal.hidden = false;
  currentPasswordInput?.focus();
}

function closeChangePasswordModal() {
  if (changePasswordModal) {
    changePasswordModal.hidden = true;
  }
}

async function saveOwnPassword() {
  const currentPassword = currentPasswordInput?.value || "";
  const newPassword = newPasswordInput?.value || "";
  const confirmPassword = confirmNewPasswordInput?.value || "";

  if (!currentPassword || !newPassword || !confirmPassword) {
    setChangePasswordStatus("Preencha a senha atual, a nova senha e a confirmacao.", "error");
    return;
  }

  if (newPassword.length < 8) {
    setChangePasswordStatus("A nova senha precisa ter pelo menos 8 caracteres.", "error");
    return;
  }

  if (newPassword !== confirmPassword) {
    setChangePasswordStatus("A confirmacao nao confere com a nova senha.", "error");
    return;
  }

  saveOwnPasswordButton.disabled = true;
  setChangePasswordStatus("Alterando senha...");

  try {
    const savedSession = safeReadStorage(AUTH_SESSION_STORAGE_KEY, null);
    const username = (savedSession?.username || savedSession?.email || "").trim();

    if (!username) {
      setChangePasswordStatus("Nao foi possivel identificar o usuario logado. Saia e entre novamente.", "error");
      return;
    }

    await supabaseRequest("rpc/change_app_user_password", {
      method: "POST",
      body: JSON.stringify({
        p_username: username,
        p_current_password: currentPassword,
        p_new_password: newPassword
      })
    });

    resetChangePasswordForm();
    setChangePasswordStatus("Senha alterada com sucesso.", "success");
  } catch (error) {
    console.error("Nao foi possivel trocar a senha.", error);
    setChangePasswordStatus(getFriendlySupabaseError(error), "error");
  } finally {
    saveOwnPasswordButton.disabled = false;
  }
}

function setReportStatus(message, type = "") {
  if (!reportStatus) return;
  reportStatus.textContent = message;
  reportStatus.classList.toggle("is-error", type === "error");
  reportStatus.classList.toggle("is-success", type === "success");
}

function updateReportFilterVisibility() {
  const mode = reportFilterMode?.value || "single";

  document.querySelectorAll(".report-filter-field").forEach((field) => {
    field.hidden = field.dataset.reportField !== mode;
  });

  clearReportResultsForFilterChange();
}

function clearReportResultsForFilterChange() {
  currentReportRows = [];
  currentReportFilterKey = "";
  editingReportRowId = null;
  renderReportRows();
  setReportStatus("Escolha o filtro e clique em Buscar ou Exportar apontamento.", "");
}

function getReportCelulaFilter() {
  return (reportCelulaFilter?.value || "").trim();
}

function isRevisaoDobraValue(value) {
  const normalizedValue = normalizeText(value);
  return normalizedValue === "revisao"
    || normalizedValue === "dobra"
    || normalizedValue === "revisao/dobra"
    || normalizedValue === "revisao dobra";
}

function isRevisaoDobraRow(row = {}) {
  return isRevisaoDobraValue(row.setor) || isRevisaoDobraValue(row.celula);
}

function reportCelulaFilterMatchesRow(row = {}, filterValue = "") {
  const normalizedFilter = normalizeText(filterValue);
  const normalizedCelula = normalizeText(row.celula || "");

  if (!normalizedFilter) return true;

  if (normalizedFilter === "revisao/dobra" || normalizedFilter === "revisao dobra") {
    return isRevisaoDobraRow(row);
  }

  if (normalizedFilter === "maquina automatica") {
    return normalizedCelula === "maquina automatica" || normalizedCelula.includes("automatica");
  }

  return normalizedCelula === normalizedFilter && !isRevisaoDobraRow(row);
}

function getReportDateRange() {
  const mode = reportFilterMode?.value || "single";

  if (mode === "single") {
    const date = reportSingleDate?.value || "";
    return date ? { mode, from: date, to: date, label: `data ${formatDate(date)}` } : null;
  }

  if (mode === "range") {
    const from = reportStartDate?.value || "";
    const to = reportEndDate?.value || "";
    if (!from || !to) return null;
    if (from > to) return { mode, from, to, invalid: true };
    return { mode, from, to, label: `periodo ${formatDate(from)} a ${formatDate(to)}` };
  }

  const month = reportMonth?.value || "";
  if (!month) return null;

  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return {
    mode,
    from: `${year}-${String(monthNumber).padStart(2, "0")}-01`,
    to: `${year}-${String(monthNumber).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
    label: `mes ${String(monthNumber).padStart(2, "0")}/${year}`
  };
}

function getReportFilterKey(range = getReportDateRange()) {
  return range && !range.invalid ? `${range.mode}:${range.from}:${range.to}:${getReportCelulaFilter()}` : "";
}

function getMonthDateRange(monthValue) {
  if (!monthValue) return null;
  const [year, monthNumber] = monthValue.split("-").map(Number);
  if (!year || !monthNumber) return null;
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return {
    year,
    monthNumber,
    daysInMonth: lastDay,
    from: `${year}-${String(monthNumber).padStart(2, "0")}-01`,
    to: `${year}-${String(monthNumber).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`
  };
}

function getDateValuesInRange(from, to) {
  const dates = [];
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
  const [toYear, toMonth, toDay] = to.split("-").map(Number);
  const currentDate = new Date(fromYear, fromMonth - 1, fromDay);
  const endDate = new Date(toYear, toMonth - 1, toDay);

  while (currentDate <= endDate) {
    dates.push(formatDateInputValue(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
}

function formatDateForSupabaseText(dateValue) {
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

function buildReportRows(rawRows) {
  return rawRows.slice().sort((firstRow, secondRow) => {
    const firstDate = firstRow.data_iso || "";
    const secondDate = secondRow.data_iso || "";
    if (firstDate !== secondDate) return firstDate.localeCompare(secondDate);
    return `${firstRow.celula || ""}${firstRow.setor || ""}${firstRow.nome || ""}`
      .localeCompare(`${secondRow.celula || ""}${secondRow.setor || ""}${secondRow.nome || ""}`);
  });
}

function isReportAcessorioRow(row = {}) {
  return normalizeText(row.celula || "") === "acessorio";
}

function shouldShowReportMetaColumns() {
  return currentReportRows.some(isReportAcessorioRow);
}

function renderReportTableHeader(showMetaColumns = shouldShowReportMetaColumns()) {
  if (!reportTableHeadRow) return;

  reportTableBody?.closest(".report-table-wrap")?.classList.toggle("has-meta-columns", showMetaColumns);
  const showActions = canManageReportRows();

  reportTableHeadRow.innerHTML = `
    <th>Data</th>
    <th>Celula</th>
    <th>Setor</th>
    <th>Nome</th>
    ${showMetaColumns ? `
      <th>Meta/dia</th>
      <th>Producao/dia</th>
    ` : ""}
    <th>Observacao</th>
    <th>Responsavel</th>
    ${showActions ? "<th>Acoes</th>" : ""}
  `;
}

function normalizeMatriculaLookupName(value) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compactMatriculaLookupName(value) {
  return normalizeMatriculaLookupName(value).replace(/\s+/g, "");
}

async function getReportMatriculaMap() {
  const rows = await supabaseRequest(
    "cadastros_colaboradores?select=cod_func,colaborador&cod_func=not.is.null&colaborador=not.is.null"
  ) || [];
  const exactMap = new Map();
  const compactMap = new Map();
  const entries = [];

  rows.forEach((row) => {
    const colaborador = row.colaborador || "";
    const matricula = row.cod_func || "";
    const exactName = normalizeMatriculaLookupName(colaborador);
    const compactName = compactMatriculaLookupName(colaborador);

    if (!exactName || !matricula) return;

    if (!exactMap.has(exactName)) exactMap.set(exactName, matricula);
    if (compactName && !compactMap.has(compactName)) compactMap.set(compactName, matricula);

    entries.push({
      exactName,
      compactName,
      matricula
    });
  });

  return { exactMap, compactMap, entries };
}

function findReportMatriculaByName(nome, lookup) {
  const exactName = normalizeMatriculaLookupName(nome);
  const compactName = compactMatriculaLookupName(nome);

  if (!exactName) return "";

  if (lookup.exactMap.has(exactName)) {
    return lookup.exactMap.get(exactName);
  }

  if (compactName && lookup.compactMap.has(compactName)) {
    return lookup.compactMap.get(compactName);
  }

  const partialMatch = lookup.entries
    .filter((entry) => {
      if (!entry.compactName || compactName.length < 8 || entry.compactName.length < 8) return false;
      return compactName.includes(entry.compactName) || entry.compactName.includes(compactName);
    })
    .sort((firstEntry, secondEntry) => secondEntry.compactName.length - firstEntry.compactName.length)[0];

  return partialMatch?.matricula || "";
}

async function enrichReportRowsWithMatricula(rows) {
  const lookup = await getReportMatriculaMap();

  return rows.map((row) => ({
    ...row,
    matricula: findReportMatriculaByName(row.nome || "", lookup)
  }));
}

async function loadReportRows({ silent = false } = {}) {
  const range = getReportDateRange();

  if (!range) {
    setReportStatus("Informe o filtro de data antes de buscar.", "error");
    return;
  }

  if (range.invalid) {
    setReportStatus("A data inicial nao pode ser maior que a data final.", "error");
    return;
  }

  try {
    if (!silent) {
      setReportStatus("Carregando relatorio...");
    }
    const celulaFilter = getReportCelulaFilter();
    const rawRows = await supabaseRequest(
      `apontamentos?select=id,data,data_iso,celula,setor,nome,meta_dia,producao_dia,observacao,responsavel&data_iso=gte.${encodeURIComponent(range.from)}&data_iso=lte.${encodeURIComponent(range.to)}&order=data_iso.asc,celula.asc,setor.asc,nome.asc`
    ) || [];
    currentReportRows = buildReportRows(rawRows.filter((row) => reportCelulaFilterMatchesRow(row, celulaFilter)));
    currentReportFilterKey = getReportFilterKey(range);
    editingReportRowId = null;
    renderReportRows();
    if (!silent) {
      setReportStatus(`${currentReportRows.length} registros encontrados para ${range.label}.`, "success");
    }
    return { rows: currentReportRows, range };
  } catch (error) {
    console.error("Nao foi possivel carregar relatorio.", error);
    setReportStatus(getFriendlySupabaseError(error), "error");
    return null;
  }
}

function renderReportRows() {
  if (!reportTableBody) return;

  const showMetaColumns = shouldShowReportMetaColumns();
  const showActions = canManageReportRows();
  renderReportTableHeader(showMetaColumns);

  if (currentReportRows.length === 0) {
    reportTableBody.innerHTML = `
      <tr>
        <td colspan="${(showMetaColumns ? 8 : 6) + (showActions ? 1 : 0)}">Nenhum registro carregado.</td>
      </tr>
    `;
    return;
  }

  reportTableBody.innerHTML = currentReportRows.map((row) => {
    const rowId = row.id || "";

    return `
      <tr data-report-row-id="${escapeHtml(rowId)}">
        <td>${escapeHtml(row.data || "")}</td>
        <td>${escapeHtml(row.celula || "")}</td>
        <td>${escapeHtml(row.setor || "")}</td>
        <td><strong>${escapeHtml(row.nome || "")}</strong></td>
        ${showMetaColumns ? `
          <td>${isReportAcessorioRow(row) ? escapeHtml(row.meta_dia || "") : ""}</td>
          <td>${isReportAcessorioRow(row) ? escapeHtml(row.producao_dia || "") : ""}</td>
        ` : ""}
        <td>${escapeHtml(row.observacao || "")}</td>
        <td>${escapeHtml(row.responsavel || "")}</td>
        ${showActions ? `<td>
          <div class="report-row-actions">
            <button class="btn btn-secondary btn-small" type="button" data-edit-report-row="${escapeHtml(rowId)}">Editar</button>
            <button class="btn btn-danger btn-small" type="button" data-delete-report-row="${escapeHtml(rowId)}">Excluir</button>
          </div>
        </td>` : ""}
      </tr>
    `;
  }).join("");
}

function getReportRowById(rowId) {
  return currentReportRows.find((row) => row.id === rowId) || null;
}

function fillReportEditForm(row) {
  if (reportEditData) reportEditData.value = row.data_iso || "";
  if (reportEditCelula) reportEditCelula.value = row.celula || "";
  if (reportEditSetor) reportEditSetor.value = row.setor || "";
  if (reportEditNome) {
    reportEditNome.value = row.nome || "";
    reportEditNome.dataset.validName = row.nome ? "true" : "false";
    reportEditNome.classList.remove("is-invalid");
    updateNameStatusWarning(reportEditNome);
  }
  if (reportEditMetaDia) reportEditMetaDia.value = row.meta_dia || "";
  if (reportEditProducaoDia) reportEditProducaoDia.value = row.producao_dia || "";
  if (reportEditObservacao) reportEditObservacao.value = row.observacao || "";
  if (reportEditResponsavel) reportEditResponsavel.value = row.responsavel || "";
}

async function fetchReportRowFromDatabase(rowId) {
  const rows = await supabaseRequest(
    `apontamentos?select=id,data,data_iso,celula,setor,nome,meta_dia,producao_dia,observacao,responsavel&id=eq.${encodeURIComponent(rowId)}&limit=1`
  ) || [];

  return rows[0] || null;
}

async function loadReportEditSuggestions() {
  const rows = await supabaseRequest(
    "apontamentos?select=celula,setor,responsavel&order=celula.asc&limit=5000"
  ) || [];

  reportEditSuggestions = {
    celula: getUniqueSortedValues([
      ...Array.from(reportCelulaFilter?.options || []).map((option) => option.value),
      ...rows.map((row) => row.celula),
      ...currentReportRows.map((row) => row.celula)
    ]),
    setor: getUniqueSortedValues([
      ...rows.map((row) => row.setor),
      ...currentReportRows.map((row) => row.setor)
    ]),
    responsavel: getUniqueSortedValues([
      ...rows.map((row) => row.responsavel),
      ...currentReportRows.map((row) => row.responsavel),
      getCurrentResponsavelName()
    ])
  };
}

async function openReportRowEdit(rowId) {
  if (!canManageReportRows()) {
    setReportStatus("Apenas admin pode editar apontamentos do relatorio.", "error");
    return;
  }

  if (!getReportRowById(rowId)) return;

  try {
    setReportStatus("Carregando dados e sugestoes do banco...");
    const [row] = await Promise.all([
      fetchReportRowFromDatabase(rowId),
      loadActiveNames(),
      loadReportEditSuggestions()
    ]);

    if (!row) {
      setReportStatus("Nao foi possivel encontrar essa linha no banco.", "error");
      return;
    }

    editingReportRowId = rowId;
    currentReportRows = currentReportRows.map((item) => item.id === rowId ? row : item);
    fillReportEditForm(row);
    setReportStatus("Dados e sugestoes carregados do banco. Edite e salve quando terminar.", "");
  } catch (error) {
    console.error("Nao foi possivel carregar a linha do relatorio.", error);
    setReportStatus(getFriendlySupabaseError(error), "error");
    return;
  }

  if (reportEditModal) reportEditModal.hidden = false;
  reportEditData?.focus();
}

function cancelReportRowEdit() {
  editingReportRowId = null;
  if (reportEditModal) reportEditModal.hidden = true;
}

function getReportEditPayload() {
  const dataIso = (reportEditData?.value || "").trim();

  if (reportEditNome && !validateNameInput(reportEditNome)) {
    return null;
  }

  const payload = {
    data_iso: dataIso || null,
    data: dataIso ? formatDateForSupabaseText(dataIso) : "",
    celula: (reportEditCelula?.value || "").trim(),
    setor: (reportEditSetor?.value || "").trim(),
    nome: (reportEditNome?.value || "").trim(),
    meta_dia: (reportEditMetaDia?.value || "").trim() || null,
    producao_dia: (reportEditProducaoDia?.value || "").trim() || null,
    observacao: (reportEditObservacao?.value || "").trim() || null,
    responsavel: (reportEditResponsavel?.value || "").trim() || null
  };

  if (!payload.data_iso || !payload.celula || !payload.setor || !payload.nome) {
    return null;
  }

  return payload;
}

async function saveReportRow(rowId = editingReportRowId) {
  if (!rowId) return;

  if (!canManageReportRows()) {
    setReportStatus("Apenas admin pode salvar alteracoes no relatorio.", "error");
    return;
  }

  const payload = getReportEditPayload();

  if (!payload) {
    setReportStatus("Preencha data, celula, setor e selecione um nome valido antes de salvar.", "error");
    return;
  }

  try {
    setReportStatus("Salvando alteracao no banco...");
    await supabaseRequest(`apontamentos?id=eq.${encodeURIComponent(rowId)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(payload)
    });
    editingReportRowId = null;
    if (reportEditModal) reportEditModal.hidden = true;
    await loadReportRows();
    setReportStatus("Linha atualizada no banco com sucesso.", "success");
  } catch (error) {
    console.error("Nao foi possivel atualizar a linha do relatorio.", error);
    setReportStatus(getFriendlySupabaseError(error), "error");
  }
}

async function deleteReportRow(rowId) {
  if (!canManageReportRows()) {
    setReportStatus("Apenas admin pode excluir apontamentos do relatorio.", "error");
    return;
  }

  const row = getReportRowById(rowId);
  if (!row) return;

  const confirmed = window.confirm(`Excluir a linha de ${row.nome || "registro"} em ${row.data || "data sem valor"}?`);
  if (!confirmed) return;

  try {
    setReportStatus("Excluindo linha do banco...");
    await supabaseRequest(`apontamentos?id=eq.${encodeURIComponent(rowId)}`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" }
    });
    currentReportRows = currentReportRows.filter((item) => item.id !== rowId);
    editingReportRowId = null;
    renderReportRows();
    setReportStatus("Linha excluida do banco com sucesso.", "success");
  } catch (error) {
    console.error("Nao foi possivel excluir a linha do relatorio.", error);
    setReportStatus(getFriendlySupabaseError(error), "error");
  }
}

async function exportReportCsv() {
  const range = getReportDateRange();

  if (!range) {
    setReportStatus("Informe o filtro de data antes de exportar.", "error");
    return;
  }

  if (range.invalid) {
    setReportStatus("A data inicial nao pode ser maior que a data final.", "error");
    return;
  }

  const filterKey = getReportFilterKey(range);
  const reportResult = currentReportFilterKey === filterKey
    ? { rows: currentReportRows, range }
    : await loadReportRows({ silent: true });
  const rows = reportResult?.rows || [];

  if (!rows.length) {
    setReportStatus(`Nenhum registro encontrado para ${range.label}.`, "error");
    return;
  }

  try {
    setReportStatus("Buscando matriculas dos colaboradores...");
    const rowsWithMatricula = await enrichReportRowsWithMatricula(rows);
    downloadReportCsv(rowsWithMatricula, reportResult.range);
    setReportStatus(`${rows.length} registros exportados para ${range.label}.`, "success");
  } catch (error) {
    console.error("Nao foi possivel buscar matriculas para o relatorio.", error);
    setReportStatus(getFriendlySupabaseError(error), "error");
  }
}

function setGraphStatus(message, type = "") {
  if (!graphStatus) return;
  graphStatus.textContent = message;
  graphStatus.classList.toggle("is-error", type === "error");
  graphStatus.classList.toggle("is-success", type === "success");
}

function updateGraphFilterVisibility() {
  const mode = graphFilterMode?.value || "month";

  document.querySelectorAll(".graph-filter-field").forEach((field) => {
    field.hidden = field.dataset.graphField !== mode;
  });
}

function getGraphDateRange() {
  const mode = graphFilterMode?.value || "month";

  if (mode === "single") {
    const date = graphSingleDate?.value || "";
    return date ? { from: date, to: date, dateValues: [date] } : null;
  }

  if (mode === "range") {
    const from = graphStartDate?.value || "";
    const to = graphEndDate?.value || "";
    if (!from || !to) return null;
    if (from > to) return { from, to, invalid: true };
    return { from, to, dateValues: getDateValuesInRange(from, to) };
  }

  const monthRange = getMonthDateRange(graphMonth?.value || "");
  if (!monthRange) return null;

  return {
    ...monthRange,
    dateValues: getDateValuesInRange(monthRange.from, monthRange.to)
  };
}

function getGraphLineKey(row) {
  return getGraphLineKeys(row)[0] || "";
}

function getGraphLineKeys(row) {
  const setor = normalizeText(row.setor || "");
  const celulaValue = normalizeText(row.celula || "");
  const targetSheet = normalizeText(row.target_sheet || "");
  const keys = [];

  if (isRevisaoDobraRow(row)) {
    return ["revisao-dobra"];
  }

  const cellMatch = celulaValue.match(/^celula\s*0?([1-9])$/);
  if (cellMatch) {
    keys.push(`celula-${cellMatch[1]}`);
  }

  if (
    celulaValue === "trava"
    || celulaValue === "alca"
    || celulaValue.startsWith("al")
    || celulaValue.includes("automatica")
    || setor.startsWith("aut. trava")
    || setor.startsWith("aut. al")
  ) {
    keys.push("maquina-automatica");
  }

  if (
    celulaValue.startsWith("acessorio")
    || celulaValue.includes("travete")
    || celulaValue.startsWith("sobre")
    || targetSheet.includes("acessorios")
  ) {
    keys.push("acessorio");
  }

  return [...new Set(keys)];
}

function getGraphRowDateValue(row) {
  if (row.__graphDateValue) {
    return row.__graphDateValue;
  }

  const dateValue = (row.data_iso || "").toString().trim();
  const isoDateValue = dateValue.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDateValue)) {
    return isoDateValue;
  }

  const textDate = (row.data || "").trim();
  const brDateMatch = textDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (brDateMatch) {
    const [, day, month, year] = brDateMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  const isoDateMatch = textDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoDateMatch) {
    const [, year, month, day] = isoDateMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return "";
}

function getGraphDay(row) {
  const dateValue = getGraphRowDateValue(row);
  return dateValue ? Number(dateValue.slice(-2)) : 0;
}

function getGraphHeaderLabel(dateValue) {
  const [, month, day] = dateValue.split("-");
  const dateValues = getGraphDateRange()?.dateValues || [];
  const crossesMonth = new Set(dateValues.map((item) => item.slice(0, 7))).size > 1;
  return crossesMonth ? `${day}/${month}` : String(Number(day));
}

function addAdminResponsavelKey(keys, value) {
  const key = normalizeText(value || "");
  if (key) keys.add(key);
}

function getUserResponsavelKeys(user = {}) {
  const keys = new Set();
  addAdminResponsavelKey(keys, user.responsavelName);
  addAdminResponsavelKey(keys, user.display_name);
  addAdminResponsavelKey(keys, user.username);
  addAdminResponsavelKey(keys, user.email);

  if (user.email) {
    addAdminResponsavelKey(keys, buildResponsavelNameFromEmail(user.email));
  }

  if (user.username) {
    addAdminResponsavelKey(keys, buildResponsavelNameFromLogin(user.username));
  }

  return keys;
}

async function loadGraphAdminResponsavelKeys() {
  const keys = new Set();

  if (isAdminUser()) {
    getUserResponsavelKeys(currentAuthenticatedUser).forEach((key) => keys.add(key));
  }

  try {
    const users = await supabaseRequest("rpc/list_app_users", {
      method: "POST",
      body: JSON.stringify({})
    }) || [];

    users
      .filter((user) => normalizeUserRole(user.role) === "admin")
      .forEach((user) => {
        getUserResponsavelKeys(user).forEach((key) => keys.add(key));
      });
  } catch (error) {
    console.error("Nao foi possivel carregar usuarios admin para o grafico.", error);
  }

  graphAdminResponsavelKeys = keys;
}

function isAdminGraphRow(row) {
  const responsavel = normalizeText(row.responsavel || "");
  return responsavel && graphAdminResponsavelKeys.has(responsavel);
}

function isNormalGraphRow(row) {
  return !isAdminGraphRow(row);
}

function createEmptyGraphStatus() {
  return {
    totalCount: 0,
    normalCount: 0,
    adminCount: 0
  };
}

function addGraphStatusFromApontamento(statusMap, row) {
  const dateValue = getGraphRowDateValue(row);
  const lineKeys = getGraphLineKeys(row);

  if (!dateValue || !lineKeys.length) return;

  lineKeys.forEach((lineKey) => {
    const mapKey = `${dateValue}-${lineKey}`;
    const currentStatus = statusMap.get(mapKey) || createEmptyGraphStatus();
    currentStatus.totalCount += 1;

    if (isNormalGraphRow(row)) {
      currentStatus.normalCount += 1;
    } else {
      currentStatus.adminCount += 1;
    }

    statusMap.set(mapKey, currentStatus);
  });
}

function buildGraphStatusMapFromApontamentos(rows) {
  const statusMap = new Map();
  rows.forEach((row) => addGraphStatusFromApontamento(statusMap, row));
  return statusMap;
}

function getGraphRowsWithResolvedDate(row, selectedDateValues = []) {
  const rows = [];
  const addedDates = new Set();
  const isoDateValue = (row.data_iso || "").toString().trim().slice(0, 10);

  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDateValue) && selectedDateValues.includes(isoDateValue)) {
    addedDates.add(isoDateValue);
    rows.push({ ...row, __graphDateValue: isoDateValue });
  }

  const textDateValue = getGraphRowDateValue({ data: row.data || "", data_iso: "" });
  if (textDateValue && selectedDateValues.includes(textDateValue) && !addedDates.has(textDateValue)) {
    rows.push({ ...row, __graphDateValue: textDateValue });
  }

  return rows.length ? rows : [row];
}

function getGraphTextDateQueryBatches(range, batchSize = 10) {
  const textDates = (range.dateValues || []).map(formatDateForSupabaseText);
  const batches = [];

  for (let index = 0; index < textDates.length; index += batchSize) {
    const batchDates = textDates.slice(index, index + batchSize);
    const orQuery = batchDates.map((dateValue) => `data.eq.${dateValue}`).join(",");
    batches.push(`or=(${orQuery})`);
  }

  return batches;
}

function getGraphHiddenSets() {
  return currentGraphHiddenItems.reduce((sets, item) => {
    if (item.item_type === "date") {
      sets.dates.add(item.item_key);
    }

    if (item.item_type === "line") {
      sets.lines.add(item.item_key);
    }

    if (item.item_type === "no_production") {
      sets.noProduction.add(item.item_key);
    }

    return sets;
  }, { dates: new Set(), lines: new Set(), noProduction: new Set() });
}

function getGraphNoProductionKey(dateValue, lineKey) {
  return `${dateValue}|${lineKey}`;
}

function getGraphNoProductionLabel(itemKey) {
  const [dateValue, lineKey] = String(itemKey || "").split("|");
  const line = graphLineDefinitions.find((definition) => definition.key === lineKey);
  return `${line?.label || lineKey || "Setor"} - ${formatDate(dateValue)}`;
}

function getGraphHiddenLabel(item) {
  if (!item) return "";

  if (item.item_type === "date") {
    return `Dia ${formatDate(item.item_key)}`;
  }

  if (item.item_type === "no_production") {
    return item.label || getGraphNoProductionLabel(item.item_key);
  }

  const line = graphLineDefinitions.find((definition) => definition.key === item.item_key);
  return line?.label || item.label || item.item_key;
}

function renderGraphHiddenItemsPanel() {
  if (!graphHiddenItemsPanel) return;

  if (!canHideGraphItems()) {
    graphHiddenItemsPanel.hidden = true;
    graphHiddenItemsPanel.innerHTML = "";
    return;
  }

  const items = currentGraphHiddenItems
    .slice()
    .sort((first, second) => {
      const getTypeOrder = (item) => item.item_type === "date" ? "0" : item.item_type === "line" ? "1" : "2";
      const firstType = getTypeOrder(first);
      const secondType = getTypeOrder(second);
      return `${firstType}-${first.item_key}`.localeCompare(`${secondType}-${second.item_key}`);
    });

  graphHiddenItemsPanel.hidden = false;

  if (!items.length) {
    graphHiddenItemsPanel.innerHTML = `
      <strong>Configuracoes do grafico</strong>
      <span>Nenhum dia oculto, linha oculta ou setor sem producao.</span>
    `;
    return;
  }

  graphHiddenItemsPanel.innerHTML = `
    <div>
      <strong>Configuracoes do grafico</strong>
      <span>${items.length} item(ns) aplicado(s) para todos os usuarios.</span>
    </div>
    <div class="graph-hidden-actions">
      ${items.map((item) => `
        <button
          class="graph-hidden-chip"
          type="button"
          data-show-graph-item="${escapeHtml(item.item_key)}"
          data-show-graph-type="${escapeHtml(item.item_type)}"
          title="Remover ${escapeHtml(getGraphHiddenLabel(item))}"
        >
          ${escapeHtml(getGraphHiddenLabel(item))}
        </button>
      `).join("")}
      <button class="graph-hidden-clear" type="button" data-show-all-graph-items>Limpar tudo</button>
    </div>
  `;
}

async function loadGraphHiddenItems() {
  try {
    currentGraphHiddenItems = await supabaseRequest(
      "graph_hidden_items?select=item_type,item_key,label&order=item_type.asc,item_key.asc"
    ) || [];
    graphHiddenItemsAvailable = true;
  } catch (error) {
    currentGraphHiddenItems = [];
    graphHiddenItemsAvailable = false;
    console.error("Nao foi possivel carregar itens ocultos do grafico.", error);
    if (canHideGraphItems()) {
      setGraphStatus("Crie a tabela graph_hidden_items no Supabase para ocultar dias e linhas do grafico.", "error");
    }
  }
}

async function saveGraphHiddenItem(itemType, itemKey, label) {
  await supabaseRequest(`graph_hidden_items?on_conflict=item_type,item_key`, {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify({
      item_type: itemType,
      item_key: itemKey,
      label,
      updated_by: currentAuthenticatedUser?.username || currentAuthenticatedUser?.email || ""
    })
  });
}

async function removeGraphHiddenItem(itemType, itemKey) {
  await supabaseRequest(
    `graph_hidden_items?item_type=eq.${encodeURIComponent(itemType)}&item_key=eq.${encodeURIComponent(itemKey)}`,
    {
      method: "DELETE",
      headers: {
        Prefer: "return=minimal"
      }
    }
  );
}

async function removeAllGraphHiddenItems() {
  await supabaseRequest("graph_hidden_items?item_key=not.is.null", {
    method: "DELETE",
    headers: {
      Prefer: "return=minimal"
    }
  });
}

async function hideGraphItem(itemType, itemKey, label) {
  if (!canHideGraphItems()) return;

  try {
    await saveGraphHiddenItem(itemType, itemKey, label);
    await loadGraphHiddenItems();
    buildGraphMatrix(currentGraphRows, currentGraphRange || getGraphDateRange());
    setGraphStatus(`${label} ocultado para todos os usuarios.`, "success");
  } catch (error) {
    console.error("Nao foi possivel ocultar item do grafico.", error);
    setGraphStatus(getFriendlySupabaseError(error), "error");
  }
}

async function showGraphItem(itemType, itemKey) {
  if (!canHideGraphItems()) return;

  try {
    await removeGraphHiddenItem(itemType, itemKey);
    await loadGraphHiddenItems();
    buildGraphMatrix(currentGraphRows, currentGraphRange || getGraphDateRange());
    setGraphStatus("Item reexibido no grafico para todos os usuarios.", "success");
  } catch (error) {
    console.error("Nao foi possivel reexibir item do grafico.", error);
    setGraphStatus(getFriendlySupabaseError(error), "error");
  }
}

async function showAllGraphItems() {
  if (!canHideGraphItems()) return;

  try {
    await removeAllGraphHiddenItems();
    await loadGraphHiddenItems();
    buildGraphMatrix(currentGraphRows, currentGraphRange || getGraphDateRange());
    setGraphStatus("Todos os dias e linhas foram reexibidos.", "success");
  } catch (error) {
    console.error("Nao foi possivel reexibir todos os itens do grafico.", error);
    setGraphStatus(getFriendlySupabaseError(error), "error");
  }
}

async function setGraphNoProduction(dateValue, lineKey, shouldMark) {
  if (!canHideGraphItems()) return;

  const itemKey = getGraphNoProductionKey(dateValue, lineKey);
  const label = getGraphNoProductionLabel(itemKey);

  try {
    if (shouldMark) {
      await saveGraphHiddenItem("no_production", itemKey, label);
      setGraphStatus(`${label} marcado como setor sem producao.`, "success");
    } else {
      await removeGraphHiddenItem("no_production", itemKey);
      setGraphStatus(`${label} removido de setor sem producao.`, "success");
    }

    await loadGraphHiddenItems();
    buildGraphMatrix(currentGraphRows, currentGraphRange || getGraphDateRange());
  } catch (error) {
    console.error("Nao foi possivel alterar setor sem producao no grafico.", error);
    setGraphStatus(getFriendlySupabaseError(error), "error");
  }
}

function buildGraphMatrix(rows, range) {
  if (!range) return;

  const statusMap = buildGraphStatusMapFromApontamentos(rows);
  const selectedStatus = graphPointingStatus?.value || "all";
  const hiddenSets = getGraphHiddenSets();
  const visibleDateValues = range.dateValues.filter((dateValue) => !hiddenSets.dates.has(dateValue));
  const visibleLines = graphLineDefinitions.filter((line) => !hiddenSets.lines.has(line.key));
  const adminUser = canHideGraphItems();

  if (graphMatrixHeader) {
    graphMatrixHeader.innerHTML = `
      <th class="graph-row-title">Setor / Celula</th>
      ${visibleDateValues.map((dateValue) => `
        <th>
          <span>${getGraphHeaderLabel(dateValue)}</span>
          ${adminUser ? `
            <button
              class="graph-hide-button"
              type="button"
              data-hide-graph-type="date"
              data-hide-graph-key="${escapeHtml(dateValue)}"
              data-hide-graph-label="Dia ${escapeHtml(formatDate(dateValue))}"
              title="Ocultar este dia para todos"
              aria-label="Ocultar dia ${escapeHtml(formatDate(dateValue))}"
            >-</button>
          ` : ""}
        </th>
      `).join("")}
    `;
  }

  if (graphMatrixBody) {
    if (!visibleLines.length || !visibleDateValues.length) {
      graphMatrixBody.innerHTML = `
        <tr>
          <td class="graph-empty-cell" colspan="${visibleDateValues.length + 1}">
            Todos os itens deste periodo estao ocultos.
          </td>
        </tr>
      `;
      renderGraphHiddenItemsPanel();
      return;
    }

    graphMatrixBody.innerHTML = visibleLines.map((line) => {
      const cells = visibleDateValues.map((dateValue) => {
        const status = statusMap.get(`${dateValue}-${line.key}`) || createEmptyGraphStatus();
        const noProductionKey = getGraphNoProductionKey(dateValue, line.key);
        const isNoProduction = hiddenSets.noProduction.has(noProductionKey);
        const hasNormalApontamento = status.normalCount > 0;
        const hasAdminApontamento = status.adminCount > 0;
        const hasAdminOnlyApontamento = hasAdminApontamento && !hasNormalApontamento;
        const hasApontamento = hasNormalApontamento || hasAdminApontamento;
        const isPastMissing = !hasApontamento && !isNoProduction && dateValue < today;
        const shouldShowMarker = selectedStatus === "all"
          || (selectedStatus === "apontado" && hasNormalApontamento)
          || (selectedStatus === "solicitacao" && hasAdminOnlyApontamento)
          || (selectedStatus === "sem_producao" && isNoProduction)
          || (selectedStatus === "nao_apontado" && !hasApontamento && !isNoProduction);
        const dayLabel = formatDate(dateValue);
        const title = hasNormalApontamento
          ? `${line.label} - ${dayLabel}: ${status.normalCount} apontamento(s) por conta normal${hasAdminApontamento ? `, ${status.adminCount} pelo admin` : ""}`
          : hasAdminOnlyApontamento
            ? `${line.label} - ${dayLabel}: ${status.adminCount} apontamento(s) pelo admin`
          : isNoProduction
            ? `${line.label} - ${dayLabel}: setor sem producao`
          : `${line.label} - ${dayLabel}: sem apontamento${isPastMissing ? " em dia anterior" : ""}`;
        const cellClass = [
          "graph-status-cell",
          hasNormalApontamento ? "is-done" : "",
          hasAdminOnlyApontamento ? "is-admin" : "",
          isNoProduction ? "is-no-production" : "",
          isPastMissing ? "is-overdue" : "",
          shouldShowMarker ? "" : "is-filtered-out"
        ].filter(Boolean).join(" ");
        const markerLabel = hasNormalApontamento ? "OK" : (hasAdminOnlyApontamento ? "!" : (isNoProduction ? "SP" : "-"));

        return `
          <td
            class="${cellClass}"
            title="${escapeHtml(adminUser ? `${title}. Clique para alternar setor sem producao.` : title)}"
            ${adminUser ? `
              data-graph-no-production-key="${escapeHtml(noProductionKey)}"
              data-graph-no-production-date="${escapeHtml(dateValue)}"
              data-graph-no-production-line="${escapeHtml(line.key)}"
              data-graph-no-production-active="${isNoProduction ? "true" : "false"}"
            ` : ""}
          >
            <span class="graph-status-marker">${shouldShowMarker ? markerLabel : ""}</span>
          </td>
        `;
      }).join("");

      return `
        <tr>
          <th class="graph-row-title${line.key === "maquina-automatica" ? " graph-row-title-compact" : ""}">
            <span>${escapeHtml(line.label)}</span>
            ${adminUser ? `
              <button
                class="graph-hide-button"
                type="button"
                data-hide-graph-type="line"
                data-hide-graph-key="${escapeHtml(line.key)}"
                data-hide-graph-label="${escapeHtml(line.label)}"
                title="Ocultar esta linha para todos"
                aria-label="Ocultar ${escapeHtml(line.label)}"
              >-</button>
            ` : ""}
          </th>
          ${cells}
        </tr>
      `;
    }).join("");
  }

  renderGraphHiddenItemsPanel();
}

async function loadMonthlyGraph() {
  const range = getGraphDateRange();

  if (!range) {
    setGraphStatus("Informe o filtro de data antes de atualizar o grafico.", "error");
    return;
  }

  if (range.invalid) {
    setGraphStatus("A data inicial nao pode ser maior que a data final.", "error");
    return;
  }

  try {
    setGraphStatus("Carregando grafico...");
    currentGraphRange = range;
    await loadGraphHiddenItems();
    await loadGraphAdminResponsavelKeys();
    const selectedColumns = "id,data,data_iso,celula,setor,responsavel,target_sheet";
    const textDateQueries = getGraphTextDateQueryBatches(range);
    const [rangeRows, ...textDateRowsByBatch] = await Promise.all([
      supabaseRequest(
        `apontamentos?select=${selectedColumns}&data_iso=gte.${encodeURIComponent(range.from)}&data_iso=lte.${encodeURIComponent(range.to)}&order=data_iso.asc,celula.asc,setor.asc`
      ),
      ...textDateQueries.map((query) => supabaseRequest(
        `apontamentos?select=${selectedColumns}&${encodeURI(query)}&order=data.asc,celula.asc,setor.asc`
      ))
    ]);
    const rowsById = new Map();
    const allRows = [
      ...(rangeRows || []),
      ...textDateRowsByBatch.flatMap((rows) => rows || [])
    ];
    allRows.forEach((row, index) => {
      getGraphRowsWithResolvedDate(row, range.dateValues).forEach((resolvedRow, resolvedIndex) => {
        const dateValue = getGraphRowDateValue(resolvedRow);
        if (!dateValue || dateValue < range.from || dateValue > range.to) return;
        rowsById.set(`${row.id || `legacy-${index}`}-${dateValue}-${resolvedIndex}`, resolvedRow);
      });
    });
    currentGraphRows = Array.from(rowsById.values());
    buildGraphMatrix(currentGraphRows, range);
    if (graphHiddenItemsAvailable) {
      setGraphStatus(`${currentGraphRows.length} registros encontrados para o periodo selecionado.`, "success");
    }
  } catch (error) {
    console.error("Nao foi possivel carregar o grafico mensal.", error);
    setGraphStatus(getFriendlySupabaseError(error), "error");
  }
}

function getCheckedPermissions(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll("input[type='checkbox']:checked"))
    .map((input) => input.value);
}

function setCheckedPermissions(container, permissions = []) {
  if (!container) return;
  const permissionSet = new Set(permissions);

  container.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.checked = permissionSet.has(input.value);
  });
}

function applyRolePermissionsToContainer(role, container) {
  if (!container) return;
  const permissions = getPermissionsForRole(role);
  setCheckedPermissions(container, permissions);

  container.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.disabled = true;
  });
}

function getCreateUserPermissions() {
  return getPermissionsForRole(userAdminRole?.value || "lider");
}

function getEditUserPermissions() {
  return getPermissionsForRole(userEditRole?.value || "lider");
}

function escapeSqlRpcText(value) {
  return (value || "").toString().trim();
}

async function loadAppUsers() {
  if (!userAdminTableBody || !canAccessView("usuarios")) return;

  try {
    setUserAdminStatus("Carregando usuarios...");
    appUsers = await supabaseRequest("rpc/list_app_users", {
      method: "POST",
      body: JSON.stringify({})
    }) || [];
    renderAppUsers();
    setUserAdminStatus(`${appUsers.length} usuarios carregados.`, "success");
  } catch (error) {
    console.error("Nao foi possivel carregar usuarios.", error);
    setUserAdminStatus(getFriendlySupabaseError(error), "error");
  }
}

async function createAppUserFromForm() {
  const username = escapeSqlRpcText(userAdminUsername?.value);
  const password = userAdminPassword?.value || "";
  const role = normalizeUserRole(userAdminRole?.value || "lider");
  const permissions = getCreateUserPermissions();

  if (!username || !password) {
    setUserAdminStatus("Preencha usuario e senha.", "error");
    return;
  }

  if (password.length < 8) {
    setUserAdminStatus("A senha precisa ter pelo menos 8 caracteres.", "error");
    return;
  }

  createUserButton.disabled = true;

  try {
    await supabaseRequest("rpc/create_app_user", {
      method: "POST",
      body: JSON.stringify({
        p_username: username,
        p_password: password,
        p_display_name: username,
        p_role: role,
        p_permissions: permissions
      })
    });

    userAdminUsername.value = "";
    userAdminPassword.value = "";
    setUserAdminStatus(`Usuario ${username} criado com sucesso.`, "success");
    await loadAppUsers();
  } catch (error) {
    console.error("Nao foi possivel criar usuario.", error);
    setUserAdminStatus(getFriendlySupabaseError(error), "error");
  } finally {
    createUserButton.disabled = false;
  }
}

function renderAppUsers() {
  if (!userAdminTableBody) return;

  userAdminTableBody.innerHTML = appUsers.map((user) => {
    const role = normalizeUserRole(user.role);
    const permissions = getEffectivePermissions(role, user.permissions);

    return `
      <tr>
        <td><strong>${escapeHtml(user.username || "-")}</strong></td>
        <td><span class="${role === "admin" ? "user-role-admin" : "user-role-gestor"}">${escapeHtml(role)}</span></td>
        <td><span class="${user.active ? "user-status-active" : "user-status-inactive"}">${user.active ? "ativo" : "inativo"}</span></td>
        <td>${escapeHtml(permissions.join(", "))}</td>
        <td><button class="btn btn-secondary btn-small" type="button" data-edit-user="${escapeHtml(user.username || "")}">Editar acesso</button></td>
      </tr>
    `;
  }).join("");
}

function openUserEditModal(username) {
  editingUser = appUsers.find((user) => user.username === username) || null;

  if (!editingUser || !userEditModal) return;

  userEditTitle.textContent = `Editar ${editingUser.username}`;
  userEditPassword.value = "";
  userEditRole.value = normalizeUserRole(editingUser.role || "lider");
  userEditActive.checked = editingUser.active !== false;
  applyRolePermissionsToContainer(userEditRole.value, editUserPermissions);
  userEditModal.hidden = false;
}

function closeUserEditModal() {
  editingUser = null;
  if (userEditModal) {
    userEditModal.hidden = true;
  }
}

async function saveUserEdit() {
  if (!editingUser) return;

  saveUserEditButton.disabled = true;

  try {
    await supabaseRequest("rpc/update_app_user", {
      method: "POST",
      body: JSON.stringify({
        p_username: editingUser.username,
        p_password: userEditPassword.value || null,
        p_role: normalizeUserRole(userEditRole.value),
        p_permissions: getEditUserPermissions(),
        p_active: Boolean(userEditActive.checked)
      })
    });

    setUserAdminStatus(`Usuario ${editingUser.username} atualizado.`, "success");
    closeUserEditModal();
    await loadAppUsers();
  } catch (error) {
    console.error("Nao foi possivel atualizar usuario.", error);
    setUserAdminStatus(getFriendlySupabaseError(error), "error");
  } finally {
    saveUserEditButton.disabled = false;
  }
}

function resetCadastroImportScreen() {
  pendingCadastroImport = null;

  if (cadastroImportText) {
    cadastroImportText.value = "";
  }

  if (cadastroImportFile) {
    cadastroImportFile.value = "";
  }

  if (cadastroImportSummary) {
    cadastroImportSummary.hidden = true;
    cadastroImportSummary.innerHTML = "";
  }

  if (cadastroImportPreview) {
    cadastroImportPreview.hidden = true;
    cadastroImportPreview.innerHTML = "";
  }

  if (confirmCadastroImportButton) {
    confirmCadastroImportButton.disabled = false;
    confirmCadastroImportButton.textContent = "Confirmar atualizacao";
  }

  setCadastroImportStatus("Nenhuma atualizacao preparada.");
}

function normalizeImportValue(value) {
  return (value || "").toString().trim();
}

function parseSpreadsheetDate(value) {
  const rawValue = normalizeImportValue(value);

  if (!rawValue) {
    return null;
  }

  const dateMatch = rawValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dateMatch) {
    const [, day, month, year] = dateMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
    return rawValue;
  }

  const parsedDate = new Date(rawValue);
  if (!Number.isNaN(parsedDate.getTime())) {
    return formatDateInputValue(parsedDate);
  }

  return null;
}

function parseIntegerValue(value) {
  const numericValue = Number.parseInt(normalizeImportValue(value), 10);
  return Number.isFinite(numericValue) ? numericValue : null;
}

function looksLikeCadastroHeader(columns) {
  return normalizeText(columns[0]).includes("cod func") ||
    normalizeText(columns[1]).includes("colaborador");
}

function detectImportDelimiter(line) {
  const delimiters = ["\t", ";", ","];
  return delimiters
    .map((delimiter) => ({
      delimiter,
      count: (line.match(new RegExp(delimiter === "\t" ? "\\t" : delimiter, "g")) || []).length
    }))
    .sort((first, second) => second.count - first.count)[0]?.delimiter || "\t";
}

function parseDelimitedLine(line, delimiter) {
  const values = [];
  let currentValue = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const nextCharacter = line[index + 1];

    if (character === "\"" && nextCharacter === "\"") {
      currentValue += "\"";
      index += 1;
      continue;
    }

    if (character === "\"") {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (character === delimiter && !insideQuotes) {
      values.push(currentValue);
      currentValue = "";
      continue;
    }

    currentValue += character;
  }

  values.push(currentValue);
  return values;
}

function parseCadastroImportText(rawText) {
  const lines = (rawText || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim());

  if (lines.length === 0) {
    return [];
  }

  const delimiter = detectImportDelimiter(lines[0]);
  const rows = lines.map((line) => parseDelimitedLine(line, delimiter));
  const dataRows = looksLikeCadastroHeader(rows[0]) ? rows.slice(1) : rows;

  return dataRows
    .map((columns) => ({
      cod_func: normalizeImportValue(columns[0]),
      colaborador: normalizeImportValue(columns[1]),
      empresa: normalizeImportValue(columns[2]) || null,
      admissao: parseSpreadsheetDate(columns[3]),
      demissao: parseSpreadsheetDate(columns[4]),
      status: normalizeImportValue(columns[5]) || null,
      unidade: normalizeImportValue(columns[6]) || null,
      turno: normalizeImportValue(columns[7]) || null,
      departamento: normalizeImportValue(columns[8]) || null,
      secao: normalizeImportValue(columns[9]) || null,
      cargo_no_registro: normalizeImportValue(columns[10]) || null,
      data_de_nascimento: parseSpreadsheetDate(columns[11]),
      idade: parseIntegerValue(columns[12]),
      sexo: normalizeImportValue(columns[13]) || null,
      faixa_etaria: normalizeImportValue(columns[14]) || null,
      mes_de_aniversario: normalizeImportValue(columns[15]) || null,
      ativo: true
    }))
    .filter((row) => row.cod_func && row.colaborador);
}

async function fetchCurrentCadastros() {
  const rows = await supabaseRequest("cadastros_colaboradores?select=*");
  return new Map((rows || []).map((row) => [row.cod_func, row]));
}

function hasCadastroChanged(currentRow, nextRow) {
  if (!currentRow) {
    return false;
  }

  return Object.keys(nextRow).some((key) => {
    const currentValue = currentRow[key] ?? null;
    const nextValue = nextRow[key] ?? null;
    return String(currentValue) !== String(nextValue);
  });
}

function buildCadastroImportPlan(rows, currentMap) {
  const nextCodes = new Set(rows.map((row) => row.cod_func));
  const novos = [];
  const alterados = [];
  const semAlteracao = [];
  const inativados = [];

  rows.forEach((row) => {
    const currentRow = currentMap.get(row.cod_func);

    if (!currentRow) {
      novos.push(row);
      return;
    }

    if (hasCadastroChanged(currentRow, row)) {
      alterados.push(row);
      return;
    }

    semAlteracao.push(row);
  });

  currentMap.forEach((row, codFunc) => {
    if (row.ativo !== false && !nextCodes.has(codFunc)) {
      inativados.push(row);
    }
  });

  return { rows, novos, alterados, semAlteracao, inativados };
}

function buildDirectCadastroImportPlan(rows) {
  const activeRows = rows.map((row) => ({ ...row, ativo: true }));

  return {
    rows: activeRows,
    novos: activeRows,
    alterados: [],
    semAlteracao: [],
    inativados: [],
    directOnly: true
  };
}

function buildInactiveCadastroRows(rows) {
  return rows.map((row) => ({
    cod_func: row.cod_func,
    colaborador: row.colaborador || row.cod_func,
    empresa: row.empresa || null,
    admissao: row.admissao || null,
    demissao: row.demissao || null,
    status: row.status || null,
    unidade: row.unidade || null,
    turno: row.turno || null,
    departamento: row.departamento || null,
    secao: row.secao || null,
    cargo_no_registro: row.cargo_no_registro || null,
    data_de_nascimento: row.data_de_nascimento || null,
    idade: row.idade ?? null,
    sexo: row.sexo || null,
    faixa_etaria: row.faixa_etaria || null,
    mes_de_aniversario: row.mes_de_aniversario || null,
    ativo: false
  }));
}

function getFriendlySupabaseError(error) {
  const details = error?.details || error?.message || "";
  const compactDetails = String(details).replace(/\s+/g, " ").trim();

  if (String(details).includes("invalid-current-password")) {
    return "Senha atual incorreta.";
  }

  if (String(details).includes("permission-denied")) {
    return "Sessao invalida ou expirada. Saia do sistema, entre novamente e tente de novo.";
  }

  if (String(details).includes("request-timeout")) {
    return "A conexao demorou demais para responder. Verifique sua internet e tente novamente.";
  }

  if (String(details).includes("Failed to fetch")) {
    return "Sem conexao com o servidor. Verifique sua internet e tente novamente.";
  }

  if (String(details).includes("Invalid API key") || String(details).includes("JWT")) {
    return "Falha de autenticacao com o servidor. Saia e entre novamente.";
  }

  if (String(details).includes("row-level security")) {
    return "Voce nao tem permissao para realizar esta acao.";
  }

  if (String(details).includes("Could not find the table")) {
    return "Erro de configuracao no servidor. Avise o administrador do sistema.";
  }

  if (error?.status === 401 || error?.status === 403) {
    return "Sem permissao para esta acao. Saia e entre novamente se o problema persistir.";
  }

  return "Nao foi possivel concluir a operacao. Tente novamente; se o problema persistir, avise o administrador.";
}

function renderCadastroImportPlan(plan) {
  if (cadastroImportSummary) {
    cadastroImportSummary.hidden = false;
    cadastroImportSummary.innerHTML = plan.directOnly
      ? `
        <article class="import-summary-item"><strong>Lidos</strong><span>${plan.rows.length}</span></article>
        <article class="import-summary-item"><strong>Comparacao</strong><span>0</span></article>
        <article class="import-summary-item"><strong>Inativados</strong><span>0</span></article>
        <article class="import-summary-item"><strong>Modo</strong><span>Direto</span></article>
      `
      : `
        <article class="import-summary-item"><strong>Novos</strong><span>${plan.novos.length}</span></article>
        <article class="import-summary-item"><strong>Alterados</strong><span>${plan.alterados.length}</span></article>
        <article class="import-summary-item"><strong>Inativados</strong><span>${plan.inativados.length}</span></article>
        <article class="import-summary-item"><strong>Sem alteracao</strong><span>${plan.semAlteracao.length}</span></article>
      `;
  }

  if (cadastroImportPreview) {
    const previewRows = plan.directOnly
      ? plan.rows.slice(0, 12).map((row) => ({ label: "Lido", row }))
      : [
        ...plan.novos.slice(0, 8).map((row) => ({ label: "Novo", row })),
        ...plan.alterados.slice(0, 8).map((row) => ({ label: "Alterado", row })),
        ...plan.inativados.slice(0, 8).map((row) => ({ label: "Inativar", row }))
      ];

    cadastroImportPreview.hidden = previewRows.length === 0;
    cadastroImportPreview.innerHTML = previewRows
      .map(({ label, row }) => `
        <article class="import-preview-row">
          <strong>${escapeHtml(label)}: ${escapeHtml(row.colaborador || row.cod_func)}</strong>
          <span>${escapeHtml(row.cod_func || "-")} | ${escapeHtml(row.empresa || "-")} | ${escapeHtml(row.status || "-")}</span>
        </article>
      `)
      .join("");
  }
}

async function previewCadastroImport() {
  pendingCadastroImport = null;

  if (confirmCadastroImportButton) {
    confirmCadastroImportButton.disabled = true;
  }

  const rows = parseCadastroImportText(cadastroImportText?.value || "");

  if (rows.length === 0) {
    setCadastroImportStatus("Cole os dados da planilha ou selecione um CSV antes de pre-visualizar.", "error");
    return;
  }

  try {
    setCadastroImportStatus("Comparando...");
    const currentMap = await fetchCurrentCadastros();
    pendingCadastroImport = buildCadastroImportPlan(rows, currentMap);
    renderCadastroImportPlan(pendingCadastroImport);
    setCadastroImportStatus(`${rows.length} cadastros lidos. Revise o resumo e confirme a atualizacao.`, "success");

    if (confirmCadastroImportButton) {
      confirmCadastroImportButton.disabled = false;
    }
  } catch (error) {
    if (error.message === "missing-supabase-config") {
      setCadastroImportStatus("Cole a SUPABASE_ANON_KEY no js/script.js antes de importar.", "error");
      return;
    }

    console.error("Nao foi possivel preparar a importacao de cadastros.", error);
    pendingCadastroImport = buildDirectCadastroImportPlan(rows);
    renderCadastroImportPlan(pendingCadastroImport);

    if (confirmCadastroImportButton) {
      confirmCadastroImportButton.disabled = false;
    }

    setCadastroImportStatus(
      `${getFriendlySupabaseError(error)} O arquivo foi lido com ${rows.length} cadastros; voce pode tentar confirmar em modo direto.`,
      "error"
    );
  }
}

async function handleCadastroImportFileChange() {
  const file = cadastroImportFile?.files?.[0];

  if (!file) {
    return;
  }

  try {
    setCadastroImportStatus(`Lendo arquivo ${file.name}...`);
    const fileText = await file.text();

    if (cadastroImportText) {
      cadastroImportText.value = fileText;
    }

    await previewCadastroImport();
  } catch (error) {
    console.error("Nao foi possivel ler o arquivo de cadastros.", error);
    setCadastroImportStatus("Nao foi possivel ler o arquivo. Exporte a planilha como CSV e tente novamente.", "error");
  }
}

async function confirmCadastroImport() {
  if (!pendingCadastroImport || pendingCadastroImport.rows.length === 0) {
    const rows = parseCadastroImportText(cadastroImportText?.value || "");

    if (rows.length === 0) {
      setCadastroImportStatus("Selecione um CSV ou cole os dados antes de confirmar.", "error");
      return;
    }

    pendingCadastroImport = buildDirectCadastroImportPlan(rows);
    renderCadastroImportPlan(pendingCadastroImport);
    setCadastroImportStatus(`Modo direto preparado com ${rows.length} cadastros. Confirmando agora...`);
  }

  const importPlan = pendingCadastroImport;

  if (confirmCadastroImportButton) {
    confirmCadastroImportButton.disabled = true;
    confirmCadastroImportButton.textContent = "Importando...";
  }

  try {
    setCadastroImportStatus("Removendo a base atual de cadastros...");

    await supabaseRequest("cadastros_colaboradores?cod_func=not.is.null", {
      method: "DELETE",
      headers: {
        Prefer: "return=minimal"
      }
    });

    setCadastroImportStatus(`Gravando ${importPlan.rows.length} cadastros da nova base...`);

    await supabaseRequest("cadastros_colaboradores?on_conflict=cod_func", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(importPlan.rows)
    });

    try {
      await supabaseRequest("importacoes_cadastros", {
        method: "POST",
        headers: {
          Prefer: "return=minimal"
        },
      body: JSON.stringify({
        total_linhas: importPlan.rows.length,
        novos: importPlan.directOnly ? 0 : importPlan.novos.length,
        alterados: importPlan.directOnly ? importPlan.rows.length : importPlan.alterados.length,
        inativados: importPlan.directOnly ? 0 : importPlan.inativados.length,
        sem_alteracao: importPlan.directOnly ? 0 : importPlan.semAlteracao.length
      })
    });
    } catch (historyError) {
      console.warn("Cadastros salvos, mas o historico da importacao nao foi gravado.", historyError);
    }

    setCadastroImportStatus(
      importPlan.directOnly
        ? `Base substituida: agora existem somente os ${importPlan.rows.length} cadastros enviados.`
        : `Base substituida: registros antigos removidos; agora existem somente os ${importPlan.rows.length} cadastros enviados.`,
      "success"
    );
    if (cadastroImportText) {
      cadastroImportText.value = "";
    }
    await loadActiveNames();
    await loadCadastroDirectory();
    pendingCadastroImport = null;
  } catch (error) {
    console.error("Nao foi possivel confirmar a importacao de cadastros.", error);
    setCadastroImportStatus(getFriendlySupabaseError(error), "error");
  } finally {
    if (confirmCadastroImportButton) {
      confirmCadastroImportButton.disabled = false;
      confirmCadastroImportButton.textContent = "Confirmar atualizacao";
    }
  }
}

function renderNameInput(label) {
  const placeholder = getNameInputPlaceholder();

  return `
    <div class="name-field">
      <input
        type="text"
        class="name-suggest-input"
        placeholder="${placeholder}"
        aria-label="${label}"
        list="activeNameOptions"
        autocomplete="off"
        spellcheck="false"
        data-valid-name="false"
        data-field="nome"
      >
      <span class="name-status-warning" hidden></span>
    </div>
  `;
}

function getCurrentContext() {
  return {
    celula: celula.value || "",
    segmento: isRevisaoDobra()
      ? "revisao-dobra"
      : (isAcessorio() ? "acessorio" : (isMaquinaAutomatica() ? "maquina-automatica" : (segmento.value || ""))),
    modo: isRevisaoDobra()
      ? "revisao-dobra"
      : (isAcessorio() ? "acessorio" : (isMaquinaAutomatica() ? "maquina-automatica" : "segmento"))
  };
}

function getContextKey(context = getCurrentContext()) {
  return context.celula || "";
}

function getContextLabel(context) {
  if (!context?.celula) {
    return "Configuracao incompleta";
  }

  if (context.modo === "revisao-dobra" || context.modo === "revisao-dobras") {
    return `${context.celula} - Revisao/Dobra`;
  }

  if (context.modo === "acessorio") {
    return `${context.celula} - Acessorio`;
  }

  if (context.modo === "maquina-automatica") {
    return `${context.celula} - Maquina Automatica`;
  }

  const segmentLabel = segmentTemplates[context.segmento]?.label || context.segmento || "Sem segmento";
  return `${context.celula} - ${segmentLabel}`;
}

function getSnapshotEntries() {
  return Array.from(tableContainer.querySelectorAll(".seed-row")).map((row) => {
    const card = row.closest(".seed-card");
    const section = row.closest(".cell-section");
    const fieldValues = {};

    row.querySelectorAll("[data-field]").forEach((input) => {
      fieldValues[input.dataset.field] = input.value?.trim() || "";
    });

    return {
      section: section?.querySelector(".cell-section-header h3")?.textContent?.trim() || "",
      setor: card?.querySelector("h3")?.textContent?.trim() || "",
      index: Number(row.dataset.rowIndex || "0"),
      nome: fieldValues.nome || "",
      metaDia: fieldValues.metaDia || "",
      producaoDia: fieldValues.producaoDia || "",
      observacao: fieldValues.observacao || ""
    };
  });
}

function createSnapshot() {
  const context = getCurrentContext();

  return {
    id: `history_${Date.now()}`,
    savedAt: new Date().toISOString(),
    context,
    contextKey: getContextKey(context),
    dataApontamento: dataApontamento.value || "",
    responsavel: getCurrentResponsavelName(),
    entries: getSnapshotEntries()
  };
}

function rememberLastSnapshot(snapshot) {
  if (!snapshot) return;
  safeWriteStorage(LAST_SNAPSHOT_STORAGE_KEY, snapshot);
}

function applySnapshot(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.entries)) return;

  if (snapshot.dataApontamento) {
    dataApontamento.value = snapshot.dataApontamento;
    validateApontamentoDate({ normalizeValue: true });
  }

  updateSummary();

  const rows = Array.from(tableContainer.querySelectorAll(".seed-row"));

  rows.forEach((row, index) => {
    const savedEntry = snapshot.entries[index];

    if (!savedEntry) return;

    row.querySelectorAll("[data-field]").forEach((input) => {
      input.value = savedEntry[input.dataset.field] || "";

      if (input.classList.contains("name-suggest-input")) {
        validateNameInput(input);
      }
    });
  });
}

function renderHistoryStatus() {
  const history = safeReadStorage(HISTORY_STORAGE_KEY, []);
  const hasContext = Boolean(celula.value);
  const snapshot = history.find((item) => item.contextKey === getContextKey());

  if (!hasContext) {
    setHistoryStatus("Selecione a celula para usar o ultimo historico salvo.");
    return;
  }

  if (!snapshot) {
    setHistoryStatus(`Nenhum historico salvo para ${celula.value}.`);
    return;
  }

  setHistoryStatus(
    `Ultimo historico salvo para ${snapshot.context.celula} em ${new Date(snapshot.savedAt).toLocaleString("pt-BR")}.`
  );
}

function saveDraftSnapshot() {
  if (!celula.value || (requiresSegmentSelection() && !segmento.value)) {
    return;
  }

  if (tableContainer.querySelectorAll(".seed-row").length === 0) {
    return;
  }

  const drafts = safeReadStorage(DRAFT_STORAGE_KEY, {});
  const snapshot = createSnapshot();

  drafts[snapshot.contextKey] = snapshot;
  safeWriteStorage(DRAFT_STORAGE_KEY, drafts);
  rememberLastSnapshot(snapshot);
}

function scheduleAutoSave() {
  window.clearTimeout(autoSaveTimer);
  autoSaveTimer = window.setTimeout(() => {
    saveDraftSnapshot();
    saveHistorySnapshot({ silent: true, replaceLatest: true });
  }, AUTO_SAVE_DELAY);
}

function restoreDraftSnapshot() {
  const drafts = safeReadStorage(DRAFT_STORAGE_KEY, {});
  const snapshot = drafts[getContextKey()];

  if (!snapshot) return;

  applySnapshot(snapshot);
}

function saveHistorySnapshot(options = {}) {
  const { silent = false, replaceLatest = false } = options;

  if (!celula.value || (requiresSegmentSelection() && !segmento.value)) {
    if (!silent) {
      window.alert("Selecione a celula e, quando necessario, o segmento antes de salvar no historico.");
    }
    return;
  }

  const entries = getSnapshotEntries();
  const hasContent = entries.some((entry) => entry.nome || entry.metaDia || entry.producaoDia || entry.observacao);

  if (!hasContent) {
    if (!silent) {
      window.alert("Preencha pelo menos um nome ou observacao antes de salvar no historico.");
    }
    return;
  }

  const snapshot = createSnapshot();
  const history = safeReadStorage(HISTORY_STORAGE_KEY, []);
  const updatedHistoryBase = history.filter((item) => item.contextKey !== snapshot.contextKey);
  const updatedHistory = [snapshot, ...updatedHistoryBase].slice(0, MAX_HISTORY_ITEMS);

  safeWriteStorage(HISTORY_STORAGE_KEY, updatedHistory);
  saveDraftSnapshot();
  rememberLastSnapshot(snapshot);
  renderHistoryStatus();

  if (!silent) {
    window.alert("Preenchimento salvo no historico deste navegador.");
  }
}

function applyLatestHistory() {
  const history = safeReadStorage(HISTORY_STORAGE_KEY, []);
  const snapshot = history.find((item) => item.contextKey === getContextKey());

  if (!snapshot) {
    window.alert("Nao existe historico salvo para essa combinacao.");
    return;
  }

  applySnapshot(snapshot);
  setHistoryStatus(`Historico aplicado. Base carregada de ${formatDate(snapshot.dataApontamento)}.`);
}

function restoreLastSession() {
  const lastSnapshot = safeReadStorage(LAST_SNAPSHOT_STORAGE_KEY, null);

  if (!lastSnapshot?.context?.celula) {
    dataApontamento.value = getTodayDateInputValue();
    updateSegmentVisibility();
    renderHistoryStatus();
    return;
  }

  dataApontamento.value = lastSnapshot.dataApontamento || getTodayDateInputValue();
  validateApontamentoDate({ normalizeValue: true });
  celula.value = lastSnapshot.context.celula || "";

  updateSegmentVisibility();

  if (lastSnapshot.context.modo === "revisao-dobra" || lastSnapshot.context.modo === "revisao-dobras") {
    segmento.value = "";
  } else {
    segmento.value = lastSnapshot.context.segmento || "";
  }

  buildTable();
  applySnapshot(lastSnapshot);
}

function getMatchingNames(query) {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return nomesAtivos.slice(0, MAX_NAME_SUGGESTIONS);
  }

  return nomesAtivos
    .filter((nome) => normalizeText(nome).includes(normalizedQuery))
    .slice(0, MAX_NAME_SUGGESTIONS);
}

function getUniqueSortedValues(values) {
  return values
    .map((value) => (value || "").toString().trim())
    .filter(Boolean)
    .filter((value, index, array) => array.findIndex((item) => normalizeText(item) === normalizeText(value)) === index)
    .sort((first, second) => first.localeCompare(second, "pt-BR"));
}

function getMatchingReportEditSuggestions(input) {
  const suggestionKey = input.dataset.reportSuggest;
  const suggestions = reportEditSuggestions[suggestionKey] || [];
  const normalizedQuery = normalizeText(input.value);

  if (!normalizedQuery) {
    return suggestions.slice(0, MAX_NAME_SUGGESTIONS);
  }

  return suggestions
    .filter((value) => normalizeText(value).includes(normalizedQuery))
    .slice(0, MAX_NAME_SUGGESTIONS);
}

function getMatchingSuggestions(input) {
  if (input.classList.contains("report-suggest-input")) {
    return getMatchingReportEditSuggestions(input);
  }

  return getMatchingNames(input.value);
}

function closeAllSuggestionPanels() {
  floatingSuggestions.hidden = true;
  floatingSuggestions.innerHTML = "";
  activeSuggestionInput = null;
  activeSuggestionIndex = -1;
}

function positionSuggestionPanel(input) {
  const rect = input.getBoundingClientRect();
  const panelWidth = Math.min(Math.max(rect.width, 360), window.innerWidth - 32);
  const left = Math.min(rect.left, window.innerWidth - panelWidth - 16);

  floatingSuggestions.style.width = `${panelWidth}px`;
  floatingSuggestions.style.left = `${Math.max(16, left)}px`;
  floatingSuggestions.style.top = `${rect.bottom + 8}px`;
}

function updateActiveSuggestionItem() {
  floatingSuggestions.querySelectorAll(".floating-suggestion-item").forEach((item, index) => {
    item.classList.toggle("is-active", index === activeSuggestionIndex);
  });
}

function applySuggestionSelection(name, input = activeSuggestionInput) {
  if (!input) return;

  input.value = name;
  if (input.classList.contains("name-suggest-input")) {
    input.dataset.validName = "true";
    input.classList.remove("is-invalid");
    input.placeholder = getNameInputPlaceholder();
    updateNameStatusWarning(input);
  }
  closeAllSuggestionPanels();
  input.focus();
}

function renderSuggestionPanel(input) {
  const matches = getMatchingSuggestions(input);

  if (matches.length === 0) {
    closeAllSuggestionPanels();
    return;
  }

  activeSuggestionInput = input;
  activeSuggestionIndex = 0;
  floatingSuggestions.innerHTML = matches
    .map((nome) => `<button class="floating-suggestion-item" type="button" data-name="${escapeHtml(nome)}">${escapeHtml(nome)}</button>`)
    .join("");
  positionSuggestionPanel(input);
  floatingSuggestions.hidden = false;
  updateActiveSuggestionItem();
}

function refreshSuggestionForCurrentInput() {
  const activeInput = document.activeElement?.closest?.(".name-suggest-input, .report-suggest-input");

  if (!activeInput) {
    return;
  }

  renderSuggestionPanel(activeInput);
}

function escapeCsvValue(value) {
  const stringValue = (value || "").toString();
  const escapedValue = stringValue.replace(/"/g, "\"\"");
  return `"${escapedValue}"`;
}

function downloadCsv(rows) {
  const header = ["Data", "Celula", "Setor", "Nome", "Meta/Dia", "Producao/Dia", "Observacao", "Responsavel"];
  const csvContent = [
    header,
    ...rows.map((row) => [
      row.data,
      row.celula,
      row.setor,
      row.nome,
      row.metaDia,
      row.producaoDia,
      row.observacao,
      row.responsavel
    ])
  ]
    .map((line) => line.map(escapeCsvValue).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "apontamento.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadReportCsv(rows, range) {
  const columns = [
    { label: "Data", key: "data", width: 105 },
    { label: "Celula", key: "celula", width: 95 },
    { label: "Setor", key: "setor", width: 150 },
    { label: "Nome", key: "nome", width: 280 },
    { label: "Matricula", key: "matricula", width: 110 },
    { label: "Observacao", key: "observacao", width: 240 },
    { label: "Responsavel", key: "responsavel", width: 170 }
  ];
  const tableRows = rows.map((row) => `
    <tr>
      ${columns.map((column) => {
        const rawValue = row[column.key] || (column.fallbackKey ? row[column.fallbackKey] : "") || "";
        const value = column.formatter ? column.formatter(rawValue) : rawValue;
        return `<td class="${column.key === "data" || column.key === "data_iso" ? "date-cell" : ""}">${escapeHtml(value)}</td>`;
      }).join("")}
    </tr>
  `).join("");
  const htmlContent = `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
          th { background: #2f6f55; color: #ffffff; font-weight: 700; border: 1px solid #255a45; padding: 8px; text-align: left; }
          td { border: 1px solid #d9eadf; padding: 7px; white-space: nowrap; }
          tr:nth-child(even) td { background: #f3faf6; }
          .date-cell { mso-number-format: "\\@"; }
          .status-cell { font-weight: 700; }
        </style>
      </head>
      <body>
        <table>
          <colgroup>
            ${columns.map((column) => `<col style="width: ${column.width}px;">`).join("")}
          </colgroup>
          <thead>
            <tr>${columns.map((column) => `<th>${column.label}</th>`).join("")}</tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([`\uFEFF${htmlContent}`], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `relatorio-apontamentos-${range.from}-a-${range.to}.xls`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getFormattedDateForExport() {
  return formatDate(dataApontamento.value);
}

function getIsoDateForExport() {
  return dataApontamento.value || "";
}

function getTargetSheetName() {
  return (isAcessorio() || isMaquinaAutomatica()) ? "ACESS\u00d3RIOS/AUTOM\u00c1TICA" : "";
}

function getTargetSheetGid() {
  return (isAcessorio() || isMaquinaAutomatica()) ? "548940093" : "";
}

function collectRowsFromSection(section, celulaLabel) {
  const rows = [];
  const cards = section.querySelectorAll(".seed-card");
  const responsavelNome = getCurrentResponsavelName();
  const targetSheet = getTargetSheetName();
  const targetSheetGid = getTargetSheetGid();

  cards.forEach((card) => {
    const setor = card.querySelector("h3")?.textContent?.trim() || "";
    const inputRows = card.querySelectorAll(".seed-row");

    inputRows.forEach((row) => {
      const fieldValues = {};

      row.querySelectorAll("[data-field]").forEach((input) => {
        fieldValues[input.dataset.field] = input.value?.trim() || "";
      });

      const nome = fieldValues.nome || "";
      const metaDia = fieldValues.metaDia || "";
      const producaoDia = fieldValues.producaoDia || "";
      const observacao = fieldValues.observacao || "";

      if (!nome && !metaDia && !producaoDia && !observacao) return;

      rows.push({
        data: getFormattedDateForExport(),
        data_iso: getIsoDateForExport(),
        celula: celulaLabel,
        setor,
        nome,
        metaDia,
        producaoDia,
        observacao,
        responsavel: responsavelNome,
        targetSheet,
        targetSheetGid
      });
    });
  });

  return rows;
}

function collectApontamentoRows() {
  const sections = tableContainer.querySelectorAll(".cell-section");
  const rows = [];

  sections.forEach((section) => {
    const cellTitle = section.querySelector(".cell-section-header h3")?.textContent?.trim();
    const currentCelula = cellTitle || celula.value || "";
    rows.push(...collectRowsFromSection(section, currentCelula));
  });

  return rows;
}

function hasInvalidNameInputs() {
  if (activeNamesLoadState !== "success" || nomesAtivos.length === 0) {
    return false;
  }

  return Array.from(tableContainer.querySelectorAll(".name-suggest-input"))
    .some((input) => input.value.trim() !== "" && input.dataset.validName !== "true");
}

async function sendRowsToSupabase(rows) {
  if (hasBlockedApontamentoRows(rows)) {
    throw new Error("blocked-apontamento-date");
  }

  const payload = rows.map((row) => ({
    data: row.data,
    data_iso: row.data_iso || null,
    celula: row.celula,
    setor: row.setor,
    nome: row.nome,
    meta_dia: row.metaDia || null,
    producao_dia: row.producaoDia || null,
    observacao: row.observacao || null,
    responsavel: row.responsavel,
    target_sheet: row.targetSheet || null,
    target_sheet_gid: row.targetSheetGid || null
  }));

  await supabaseRequest("apontamentos", {
    method: "POST",
    headers: {
      Prefer: "return=minimal"
    },
    body: JSON.stringify(payload)
  });
}

function validateNameInput(input) {
  if (activeNamesLoadState !== "success" || nomesAtivos.length === 0) {
    input.dataset.validName = input.value.trim() ? "true" : "false";
    input.classList.remove("is-invalid");
    updateNameStatusWarning(input);
    return true;
  }

  const exactMatch = isExactActiveName(input.value);
  input.dataset.validName = exactMatch ? "true" : "false";
  input.classList.toggle("is-invalid", input.value.trim() !== "" && !exactMatch);
  updateNameStatusWarning(input);
  return exactMatch;
}

function updateSummary() {
  resumoData.textContent = formatDate(dataApontamento.value);
  resumoCelula.textContent = celula.value || "Nenhuma celula selecionada";
  resumoSegmento.textContent = !requiresSegmentSelection()
    ? "Nao se aplica"
    : (segmentTemplates[segmento.value]?.label || "Nenhum segmento selecionado");
}

function updateSegmentVisibility() {
  const hidden = !requiresSegmentSelection();
  segmentoField.classList.toggle("is-hidden", hidden);
  segmento.disabled = hidden;

  if (hidden) {
    segmento.value = "";
  }

  updateSummary();
}

function renderCardLayout(rows, sectionTitle = "") {
  const cardsMarkup = rows.map((item) => {
    const personRows = Array.from({ length: item.quantidade }, (_, index) => `
      <div class="seed-row" data-row-index="${index}">
        <div class="seed-index">${index + 1}</div>
        <div class="seed-inputs">
          ${renderNameInput(`Nome ${index + 1} para ${item.setor}${sectionTitle ? ` em ${sectionTitle}` : ""}`)}
          <input type="text" placeholder="Preencha a observacao" aria-label="Observacao ${index + 1} para ${item.setor}${sectionTitle ? ` em ${sectionTitle}` : ""}" data-field="observacao">
        </div>
      </div>
    `).join("");

    return `
      <article class="seed-card">
        <div class="seed-card-header">
          <div>
            <span class="seed-tag">Setor</span>
            <h3>${item.setor}</h3>
          </div>
        </div>
        <div class="seed-columns">
          <span>Nome</span>
          <span>Observacao</span>
        </div>
        <div class="seed-list">
          ${personRows}
        </div>
      </article>
    `;
  }).join("");

  return `
    <section class="cell-section">
      ${sectionTitle ? `<div class="cell-section-header"><h3>${sectionTitle}</h3></div>` : ""}
      <div class="seed-grid">
        ${cardsMarkup}
      </div>
    </section>
  `;
}

function renderAcessorioTableSection(template) {
  const cardsMarkup = template.rows.map((item) => {
    const personRows = Array.from({ length: item.quantidade }, (_, index) => `
      <div class="seed-row acessorio-process-row" data-row-index="${index}">
        <div class="seed-index">${index + 1}</div>
        <div class="acessorio-process-inputs">
          ${renderNameInput(`Nome ${index + 1} para ${item.setor} em ${template.label}`)}
          <input type="text" placeholder="Meta/dia" aria-label="Meta/dia ${index + 1} para ${item.setor} em ${template.label}" data-field="metaDia">
          <input type="text" placeholder="Producao/dia" aria-label="Producao/dia ${index + 1} para ${item.setor} em ${template.label}" data-field="producaoDia">
          <input type="text" placeholder="Observacao" aria-label="Observacao ${index + 1} para ${item.setor} em ${template.label}" data-field="observacao">
        </div>
      </div>
    `).join("");

    return `
      <article class="seed-card acessorio-process-card">
        <div class="seed-card-header">
          <div>
            <span class="seed-tag">Processo</span>
            <h3>${item.setor}</h3>
          </div>
        </div>
        <div class="acessorio-process-columns">
          <span>Nome</span>
          <span>Meta/dia</span>
          <span>Producao/dia</span>
          <span>Observacao</span>
        </div>
        <div class="seed-list">
          ${personRows}
        </div>
      </article>
    `;
  }).join("");

  return `
    <section class="cell-section">
      <div class="cell-section-header"><h3>${template.label}</h3></div>
      <div class="seed-grid acessorio-process-grid">
        ${cardsMarkup}
      </div>
    </section>
  `;
}

function buildRevisaoDobraLayout() {
  const cellSections = Array.from(
    { length: 9 },
    (_, index) => renderCardLayout(revisaoDobraTemplate, `Celula ${index + 1}`)
  ).join("");

  tableContainer.innerHTML = `
    <div class="seed-layout">
      <div class="seed-intro">
        <strong>Preenchimento de Revisao/Dobra</strong>
        <p>Preencha revisao e dobra para cada uma das 9 celulas.</p>
      </div>
      <div class="cell-section-list">
        ${cellSections}
      </div>
    </div>
  `;
}

function buildSegmentLayout(selectedSegment) {
  tableContainer.innerHTML = `
    <div class="seed-layout">
      <div class="seed-intro">
        <strong>Preenchimento por setor</strong>
        <p>Preencha primeiro todas as pessoas de um setor e depois siga para o proximo bloco.</p>
      </div>
      ${renderCardLayout(selectedSegment.rows)}
    </div>
  `;
}

function buildAcessorioLayout() {
  const sectionsMarkup = acessorioTemplates.map((template) => renderAcessorioTableSection(template)).join("");

  tableContainer.innerHTML = `
    <div class="seed-layout">
      <div class="seed-intro">
        <strong>Preenchimento de Acessorio</strong>
        <p>Preencha nome, meta por dia, producao por dia e observacao para cada linha dos acessorios.</p>
      </div>
      <div class="cell-section-list">
        ${sectionsMarkup}
      </div>
    </div>
  `;
}

function buildMaquinaAutomaticaRows(prefix, total) {
  return Array.from({ length: total }, (_, index) => ({
    setor: `${prefix} ${String(index + 1).padStart(2, "0")}`,
    quantidade: 2
  }));
}

function buildMaquinaAutomaticaLayout() {
  const maquinaAutomaticaTemplates = [
    {
      label: "Trava",
      rows: buildMaquinaAutomaticaRows("Aut. Trava", 4)
    },
    {
      label: "Alça",
      rows: buildMaquinaAutomaticaRows("Aut. Alça", 12)
    }
  ];
  const sectionsMarkup = maquinaAutomaticaTemplates
    .map((template) => renderAcessorioTableSection(template))
    .join("");

  tableContainer.innerHTML = `
    <div class="seed-layout">
      <div class="seed-intro">
        <strong>Preenchimento de Máquina Automatica</strong>
        <p>Preencha nome, meta por dia, producao por dia e observacao para cada linha da maquina automatica.</p>
      </div>
      <div class="cell-section-list">
        ${sectionsMarkup}
      </div>
    </div>
  `;
}

function buildTable() {
  updateSummary();
  closeAllSuggestionPanels();

  if (isRevisaoDobra()) {
    buildRevisaoDobraLayout();
    restoreDraftSnapshot();
    renderHistoryStatus();
    return;
  }

  if (isAcessorio()) {
    buildAcessorioLayout();
    restoreDraftSnapshot();
    renderHistoryStatus();
    return;
  }

  if (isMaquinaAutomatica()) {
    buildMaquinaAutomaticaLayout();
    restoreDraftSnapshot();
    renderHistoryStatus();
    return;
  }

  const selectedSegment = segmentTemplates[segmento.value];

  if (!selectedSegment) {
    tableContainer.innerHTML = `
      <div class="empty-state">
        Selecione um segmento, escolha Acessorio, Máquina Automatica ou use Revisao/Dobra para gerar o apontamento.
      </div>
    `;
    renderHistoryStatus();
    return;
  }

  buildSegmentLayout(selectedSegment);
  restoreDraftSnapshot();
  renderHistoryStatus();
}

async function finalizeApontamento() {
  syncResponsavelDisplayFromSession();

  if (!dataApontamento.value || !celula.value) {
    window.alert("Preencha a data e a celula antes de finalizar o apontamento.");
    return;
  }

  if (!validateApontamentoDate()) {
    return;
  }

  if (requiresSegmentSelection() && !segmento.value) {
    window.alert("Selecione um segmento antes de finalizar o apontamento.");
    return;
  }

  if (hasInvalidNameInputs()) {
    window.alert("Existe nome digitado fora da lista permitida. Corrija antes de finalizar.");
    return;
  }

  const rows = collectApontamentoRows();

  if (rows.length === 0) {
    window.alert("Nenhum apontamento preenchido para enviar.");
    return;
  }

  openReviewModal(rows);
}

function clearForm() {
  dataApontamento.value = getTodayDateInputValue();
  showDateValidationMessage("");
  celula.value = "";
  segmento.value = "";
  updateSegmentVisibility();
  updateSummary();
  buildTable();
}

const YESTERDAY_CUTOFF_HOUR = 9;
const YESTERDAY_CUTOFF_MINUTE = 0;
const now = new Date();
const today = formatDateInputValue(now);
const yesterdayDate = new Date(now);
yesterdayDate.setDate(yesterdayDate.getDate() - 1);
const yesterday = formatDateInputValue(yesterdayDate);

if (reportSingleDate) reportSingleDate.value = today;
if (reportStartDate) reportStartDate.value = today;
if (reportEndDate) reportEndDate.value = today;
if (reportMonth) reportMonth.value = today.slice(0, 7);
if (graphSingleDate) graphSingleDate.value = today;
if (graphStartDate) graphStartDate.value = today;
if (graphEndDate) graphEndDate.value = today;
if (graphMonth) graphMonth.value = today.slice(0, 7);

updateApontamentoDateLimits();

loadActiveNames();
renderProjectionCalculator();
loadProcessMetas();
setHistoryStatus("Historico automatico ativo neste navegador. Os envios confirmados sao gravados.");
applyTheme(getPreferredTheme());
initializeAuthState();
syncResponsavelDisplayFromSession();
applyPermissionVisibility();

appViewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveView(button.dataset.viewTarget);

    if (button.dataset.viewTarget === "usuarios") {
      loadAppUsers();
    }

    if (button.dataset.viewTarget === "relatorios") {
      updateReportFilterVisibility();
    }

    if (button.dataset.viewTarget === "cadastros") {
      loadProcessMetas();
      loadCadastroDirectory();
    }

    if (button.dataset.viewTarget === "grafico" && graphMatrixBody && !graphMatrixBody.children.length) {
      loadMonthlyGraph();
    }
  });
});

dataApontamento.addEventListener("change", () => {
  updateApontamentoDateLimits();
  validateApontamentoDate();
  updateSummary();
});
dataApontamento.addEventListener("focus", updateApontamentoDateLimits);
dataApontamento.addEventListener("change", scheduleAutoSave);
celula.addEventListener("change", () => {
  updateApontamentoDateLimits();
  validateApontamentoDate({ normalizeValue: true });
  updateSegmentVisibility();
  buildTable();
});
segmento.addEventListener("change", buildTable);
if (gerarTabelaBtn) {
  gerarTabelaBtn.addEventListener("click", buildTable);
}
if (finalizarApontamentoBtn) {
  finalizarApontamentoBtn.addEventListener("click", finalizeApontamento);
}
if (limparFormularioBtn) {
  limparFormularioBtn.addEventListener("click", clearForm);
}
if (reviewCloseButton) {
  reviewCloseButton.addEventListener("click", closeReviewModal);
}
if (reviewCancelButton) {
  reviewCancelButton.addEventListener("click", closeReviewModal);
}
if (reviewConfirmButton) {
  reviewConfirmButton.addEventListener("click", () => {
    if (pendingReviewRows.length === 0) {
      closeReviewModal();
      return;
    }

    submitReviewedApontamento(pendingReviewRows);
  });
}
if (previewCadastroImportButton) {
  previewCadastroImportButton.addEventListener("click", previewCadastroImport);
}
if (cadastroImportFile) {
  cadastroImportFile.addEventListener("change", handleCadastroImportFileChange);
}
if (reloadCadastroDirectoryButton) {
  reloadCadastroDirectoryButton.addEventListener("click", loadCadastroDirectory);
}
[
  cadastroDirectorySearch,
  cadastroDirectoryStatus,
  cadastroDirectoryDepartamento,
  cadastroDirectorySecao
].forEach((input) => {
  if (!input) return;
  input.addEventListener("input", renderCadastroDirectory);
  input.addEventListener("change", renderCadastroDirectory);
});
if (clearCadastroImportButton) {
  clearCadastroImportButton.addEventListener("click", resetCadastroImportScreen);
}
if (confirmCadastroImportButton) {
  confirmCadastroImportButton.addEventListener("click", confirmCadastroImport);
}
if (openMetaCreateButton) {
  openMetaCreateButton.addEventListener("click", openMetaCreateCard);
}
if (saveMetaButton) {
  saveMetaButton.addEventListener("click", saveMetaFromForm);
}
if (cancelMetaEditButton) {
  cancelMetaEditButton.addEventListener("click", () => {
    resetMetaForm();
    setMetasStatus("Edicao cancelada.", "");
  });
}
if (metaSearchInput) {
  metaSearchInput.addEventListener("input", renderMetasTable);
}
if (metasTableBody) {
  metasTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-meta]");
    if (!button) return;
    openMetaEdit(button.dataset.editMeta);
  });
}
if (createUserButton) {
  createUserButton.addEventListener("click", createAppUserFromForm);
}
if (userAdminRole) {
  userAdminRole.addEventListener("change", () => applyRolePermissionsToContainer(userAdminRole.value, createUserPermissions));
  applyRolePermissionsToContainer(userAdminRole.value || "lider", createUserPermissions);
}
if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}
if (userAdminTableBody) {
  userAdminTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-user]");
    if (!button) return;
    openUserEditModal(button.dataset.editUser);
  });
}
if (userEditCloseButton) {
  userEditCloseButton.addEventListener("click", closeUserEditModal);
}
if (userEditRole) {
  userEditRole.addEventListener("change", () => applyRolePermissionsToContainer(userEditRole.value, editUserPermissions));
}
if (cancelUserEditButton) {
  cancelUserEditButton.addEventListener("click", closeUserEditModal);
}
if (userEditModal) {
  userEditModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-user-edit]")) {
      closeUserEditModal();
    }
  });
}
if (saveUserEditButton) {
  saveUserEditButton.addEventListener("click", saveUserEdit);
}
if (floatingChangePasswordButton) {
  floatingChangePasswordButton.addEventListener("click", openChangePasswordModal);
}
if (changePasswordCloseButton) {
  changePasswordCloseButton.addEventListener("click", closeChangePasswordModal);
}
if (changePasswordModal) {
  changePasswordModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-change-password]")) {
      closeChangePasswordModal();
    }
  });
}
if (saveOwnPasswordButton) {
  saveOwnPasswordButton.addEventListener("click", saveOwnPassword);
}
if (reportFilterMode) {
  reportFilterMode.addEventListener("change", updateReportFilterVisibility);
  updateReportFilterVisibility();
}
[reportSingleDate, reportStartDate, reportEndDate, reportMonth, reportCelulaFilter].forEach((input) => {
  if (input) {
    input.addEventListener("change", clearReportResultsForFilterChange);
  }
});
if (loadReportButton) {
  loadReportButton.addEventListener("click", loadReportRows);
}
if (exportReportCsvButton) {
  exportReportCsvButton.addEventListener("click", exportReportCsv);
}
if (reportTableBody) {
  reportTableBody.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-report-row]");
    if (editButton) {
      openReportRowEdit(editButton.dataset.editReportRow);
      return;
    }

    const deleteButton = event.target.closest("[data-delete-report-row]");
    if (deleteButton) {
      deleteReportRow(deleteButton.dataset.deleteReportRow);
    }
  });
}
if (reportEditCloseButton) {
  reportEditCloseButton.addEventListener("click", cancelReportRowEdit);
}
if (cancelReportEditButton) {
  cancelReportEditButton.addEventListener("click", cancelReportRowEdit);
}
if (reportEditModal) {
  reportEditModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-report-edit]")) {
      cancelReportRowEdit();
    }
  });

  reportEditModal.addEventListener("focusin", (event) => {
    const input = event.target.closest(".name-suggest-input, .report-suggest-input");
    if (!input) return;
    renderSuggestionPanel(input);
  });

  reportEditModal.addEventListener("input", (event) => {
    const input = event.target.closest(".name-suggest-input, .report-suggest-input");

    if (!input) return;

    if (input.classList.contains("name-suggest-input")) {
      validateNameInput(input);
    }
    renderSuggestionPanel(input);
  });

  reportEditModal.addEventListener("keyup", (event) => {
    const input = event.target.closest(".name-suggest-input, .report-suggest-input");
    if (!input) return;
    renderSuggestionPanel(input);
  });

  reportEditModal.addEventListener("keydown", (event) => {
    const input = event.target.closest(".name-suggest-input, .report-suggest-input");

    if (!input || floatingSuggestions.hidden || activeSuggestionInput !== input) return;

    const items = Array.from(floatingSuggestions.querySelectorAll(".floating-suggestion-item"));

    if (items.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      activeSuggestionIndex = Math.min(activeSuggestionIndex + 1, items.length - 1);
      updateActiveSuggestionItem();
      items[activeSuggestionIndex].scrollIntoView({ block: "nearest" });
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      activeSuggestionIndex = Math.max(activeSuggestionIndex - 1, 0);
      updateActiveSuggestionItem();
      items[activeSuggestionIndex].scrollIntoView({ block: "nearest" });
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selectedItem = items[activeSuggestionIndex] || items[0];

      if (selectedItem) {
        applySuggestionSelection(selectedItem.dataset.name || selectedItem.textContent || "", input);
      }
    }

    if (event.key === "Escape") {
      closeAllSuggestionPanels();
    }
  });

  reportEditModal.addEventListener("focusout", (event) => {
    const input = event.target.closest(".name-suggest-input, .report-suggest-input");

    if (!input) return;

    setTimeout(() => {
      const stillInsideField = input.classList.contains("name-suggest-input")
        && document.activeElement?.closest(".name-field") === input.closest(".name-field");

      if (stillInsideField) return;

      if (input.classList.contains("report-suggest-input")) {
        closeAllSuggestionPanels();
        return;
      }

      const isValid = validateNameInput(input);

      if (!isValid && input.value.trim() !== "") {
        input.value = "";
        input.dataset.validName = "false";
        input.classList.remove("is-invalid");
        input.placeholder = "Selecione um nome da lista";
        updateNameStatusWarning(input);
      }

      closeAllSuggestionPanels();
    }, 120);
  });
}
if (saveReportEditButton) {
  saveReportEditButton.addEventListener("click", () => saveReportRow());
}
if (graphFilterMode) {
  graphFilterMode.addEventListener("change", updateGraphFilterVisibility);
  updateGraphFilterVisibility();
}
if (loadGraphButton) {
  loadGraphButton.addEventListener("click", loadMonthlyGraph);
}
if (graphMatrixHeader) {
  graphMatrixHeader.addEventListener("click", (event) => {
    const button = event.target.closest("[data-hide-graph-type]");
    if (!button) return;

    hideGraphItem(button.dataset.hideGraphType, button.dataset.hideGraphKey, button.dataset.hideGraphLabel);
  });
}
if (graphMatrixBody) {
  graphMatrixBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-hide-graph-type]");
    if (!button) return;

    hideGraphItem(button.dataset.hideGraphType, button.dataset.hideGraphKey, button.dataset.hideGraphLabel);
  });

  graphMatrixBody.addEventListener("click", (event) => {
    const cell = event.target.closest("[data-graph-no-production-key]");
    if (!cell) return;

    const dateValue = cell.dataset.graphNoProductionDate || "";
    const lineKey = cell.dataset.graphNoProductionLine || "";
    const shouldMark = cell.dataset.graphNoProductionActive !== "true";
    setGraphNoProduction(dateValue, lineKey, shouldMark);
  });
}
if (graphHiddenItemsPanel) {
  graphHiddenItemsPanel.addEventListener("click", (event) => {
    const showAllButton = event.target.closest("[data-show-all-graph-items]");
    if (showAllButton) {
      showAllGraphItems();
      return;
    }

    const showButton = event.target.closest("[data-show-graph-item]");
    if (!showButton) return;

    showGraphItem(showButton.dataset.showGraphType, showButton.dataset.showGraphItem);
  });
}
if (projectionCalculatorToggle) {
  projectionCalculatorToggle.addEventListener("click", () => {
    toggleProjectionCalculator();
  });
}
if (projectionCalculatorClose) {
  projectionCalculatorClose.addEventListener("click", () => {
    toggleProjectionCalculator(false);
  });
}
if (projectionCalculatorMinimize) {
  projectionCalculatorMinimize.addEventListener("click", toggleProjectionCalculatorMinimized);
}
if (projectionCalculatorHeader) {
  projectionCalculatorHeader.addEventListener("pointerdown", handleProjectionDragStart);
  projectionCalculatorHeader.addEventListener("pointermove", handleProjectionDragMove);
  projectionCalculatorHeader.addEventListener("pointerup", handleProjectionDragEnd);
  projectionCalculatorHeader.addEventListener("pointercancel", handleProjectionDragEnd);
  projectionCalculatorHeader.addEventListener("dblclick", (event) => {
    if (event.target.closest("button, input, select, textarea")) return;
    toggleProjectionCalculatorMinimized();
  });
}
if (projectionCalculator && "ResizeObserver" in window) {
  const projectionResizeObserver = new ResizeObserver(() => {
    ensureProjectionCalculatorPosition();
  });
  projectionResizeObserver.observe(projectionCalculator);
}
if (projectionTableBody) {
  projectionTableBody.addEventListener("change", (event) => {
    const row = event.target.closest("[data-projection-row]");

    if (!row) return;

    updateProjectionRow(row);
    updateProjectionSummary();
  });

  projectionTableBody.addEventListener("input", (event) => {
    const row = event.target.closest("[data-projection-row]");

    if (!row) return;

    updateProjectionRow(row);
    updateProjectionSummary();
  });
}
tableContainer.addEventListener("focusin", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (!input) return;
  renderSuggestionPanel(input);
});

tableContainer.addEventListener("click", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (!input) return;

  renderSuggestionPanel(input);
});

tableContainer.addEventListener("input", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (input) {
    validateNameInput(input);
    renderSuggestionPanel(input);
  }

  scheduleAutoSave();
});

tableContainer.addEventListener("keyup", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (!input) return;

  renderSuggestionPanel(input);
});

tableContainer.addEventListener("keydown", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (!input || floatingSuggestions.hidden || activeSuggestionInput !== input) return;

  const items = Array.from(floatingSuggestions.querySelectorAll(".floating-suggestion-item"));

  if (items.length === 0) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeSuggestionIndex = Math.min(activeSuggestionIndex + 1, items.length - 1);
    updateActiveSuggestionItem();
    items[activeSuggestionIndex].scrollIntoView({ block: "nearest" });
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    activeSuggestionIndex = Math.max(activeSuggestionIndex - 1, 0);
    updateActiveSuggestionItem();
    items[activeSuggestionIndex].scrollIntoView({ block: "nearest" });
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    const selectedItem = items[activeSuggestionIndex] || items[0];

    if (selectedItem) {
      applySuggestionSelection(selectedItem.dataset.name || selectedItem.textContent || "", input);
    }
  }

  if (event.key === "Escape") {
    closeAllSuggestionPanels();
  }
});

tableContainer.addEventListener("focusout", (event) => {
  const input = event.target.closest(".name-suggest-input");

  if (!input) return;

  setTimeout(() => {
    const stillInsideField = document.activeElement?.closest(".name-field") === input.closest(".name-field");

    if (stillInsideField) return;

    const isValid = validateNameInput(input);

    if (!isValid && input.value.trim() !== "") {
      input.value = "";
      input.dataset.validName = "false";
      input.classList.remove("is-invalid");
      input.placeholder = "Selecione um nome da lista";
      updateNameStatusWarning(input);
    }

    closeAllSuggestionPanels();
  }, 120);
});

floatingSuggestions.addEventListener("pointerdown", (event) => {
  const button = event.target.closest(".floating-suggestion-item");

  if (!button) return;

  event.preventDefault();
  applySuggestionSelection(button.dataset.name || button.textContent || "");
});

floatingSuggestions.addEventListener("click", (event) => {
  const button = event.target.closest(".floating-suggestion-item");

  if (!button) return;

  applySuggestionSelection(button.dataset.name || button.textContent || "");
});

window.addEventListener("resize", () => {
  if (activeSuggestionInput && !floatingSuggestions.hidden) {
    positionSuggestionPanel(activeSuggestionInput);
  }
});

window.addEventListener("scroll", () => {
  if (activeSuggestionInput && !floatingSuggestions.hidden) {
    positionSuggestionPanel(activeSuggestionInput);
  }
}, true);

window.addEventListener("resize", () => {
  ensureProjectionCalculatorPosition();
});

document.addEventListener("pointerdown", (event) => {
  if (event.target.closest("[data-close-review=\"true\"]")) {
    closeReviewModal();
    return;
  }

  if (
    event.target.closest(".name-suggest-input") ||
    event.target.closest(".report-suggest-input") ||
    event.target.closest(".floating-suggestions")
  ) {
    return;
  }

  closeAllSuggestionPanels();
});

if (floatingLogoutButton) {
  floatingLogoutButton.addEventListener("click", handleLogout);
}

window.setInterval(refreshSuggestionForCurrentInput, 1200);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && reviewModal && !reviewModal.hidden) {
    closeReviewModal();
  }
});
