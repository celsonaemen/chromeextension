const resetBtn = document.getElementById("resetBtn");
const includeGov = document.getElementById("includeGov");
const statusEl = document.getElementById("status");

const JUCEMG_ORIGINS = [
  "https://jucemg.mg.gov.br",
  "https://portalservicos.jucemg.mg.gov.br"
];

const GOV_ORIGINS = [
  "https://www.gov.br",
  "https://sso.acesso.gov.br"
];

function setStatus(message) {
  statusEl.textContent = message;
}

function browserPromise(fn) {
  return new Promise((resolve, reject) => {
    fn(() => {
      const err = chrome.runtime.lastError;
      if (err) {
        reject(new Error(err.message));
        return;
      }
      resolve();
    });
  });
}

function createTab(createProperties) {
  return new Promise((resolve, reject) => {
    chrome.tabs.create(createProperties, (tab) => {
      const err = chrome.runtime.lastError;
      if (err) {
        reject(new Error(err.message));
        return;
      }
      resolve(tab);
    });
  });
}

async function clearSiteData(origins) {
  const options = {
    origins,
    since: 0
  };

  const dataToRemove = {
    cache: true,
    cookies: true,
    fileSystems: true,
    indexedDB: true,
    localStorage: true,
    pluginData: true,
    serviceWorkers: true,
    webSQL: true
  };

  await browserPromise((done) => chrome.browsingData.remove(options, dataToRemove, done));
}

resetBtn.addEventListener("click", async () => {
  const origins = [...JUCEMG_ORIGINS];
  if (includeGov.checked) {
    origins.push(...GOV_ORIGINS);
  }

  resetBtn.disabled = true;
  setStatus("Limpando sessão...");

  try {
    await clearSiteData(origins);
    setStatus("Sessão limpa. Abrindo o portal da JUCEMG...");
    await createTab({
      url: "https://portalservicos.jucemg.mg.gov.br/Portal/pages/principal.jsf"
    });
    setStatus("Pronto. Faça login com a outra conta.");
  } catch (error) {
    setStatus(`Falhou ao limpar: ${error.message}`);
  } finally {
    resetBtn.disabled = false;
  }
});
