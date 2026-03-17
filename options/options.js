document.addEventListener('DOMContentLoaded', async () => {
    await loadSettings();
    setupEventListeners();
});

async function loadSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get({
            showIF: true,
            showJCR: true,
            showCAS: true,
            showCCF: true,
            showIndex: true,
            compactMode: false,
            enableSites: {
                googleScholar: true,
                pubmed: true,
                wos: true,
                cnki: true,
                wanfang: true
            }
        }, (items) => {
            document.getElementById('showIF').checked = items.showIF;
            document.getElementById('showJCR').checked = items.showJCR;
            document.getElementById('showCAS').checked = items.showCAS;
            document.getElementById('showCCF').checked = items.showCCF;
            document.getElementById('showIndex').checked = items.showIndex;
            document.getElementById('compactMode').checked = items.compactMode;

            if (items.enableSites) {
                document.getElementById('enableGoogleScholar').checked = items.enableSites.googleScholar;
                document.getElementById('enablePubmed').checked = items.enableSites.pubmed;
                document.getElementById('enableWos').checked = items.enableSites.wos;
                document.getElementById('enableCnki').checked = items.enableSites.cnki;
                document.getElementById('enableWanfang').checked = items.enableSites.wanfang;
            }

            resolve();
        });
    });
}

function setupEventListeners() {
    document.getElementById('saveBtn').addEventListener('click', saveSettings);
    document.getElementById('resetBtn').addEventListener('click', resetSettings);
}

function saveSettings() {
    const settings = {
        showIF: document.getElementById('showIF').checked,
        showJCR: document.getElementById('showJCR').checked,
        showCAS: document.getElementById('showCAS').checked,
        showCCF: document.getElementById('showCCF').checked,
        showIndex: document.getElementById('showIndex').checked,
        compactMode: document.getElementById('compactMode').checked,
        enableSites: {
            googleScholar: document.getElementById('enableGoogleScholar').checked,
            pubmed: document.getElementById('enablePubmed').checked,
            wos: document.getElementById('enableWos').checked,
            cnki: document.getElementById('enableCnki').checked,
            wanfang: document.getElementById('enableWanfang').checked
        }
    };

    chrome.storage.sync.set(settings, () => {
        showNotification('设置已保存', 'success');
    });
}

function resetSettings() {
    const defaultSettings = {
        showIF: true,
        showJCR: true,
        showCAS: true,
        showCCF: true,
        showIndex: true,
        compactMode: false,
        enableSites: {
            googleScholar: true,
            pubmed: true,
            wos: true,
            cnki: true,
            wanfang: true
        }
    };

    chrome.storage.sync.set(defaultSettings, () => {
        document.getElementById('showIF').checked = defaultSettings.showIF;
        document.getElementById('showJCR').checked = defaultSettings.showJCR;
        document.getElementById('showCAS').checked = defaultSettings.showCAS;
        document.getElementById('showCCF').checked = defaultSettings.showCCF;
        document.getElementById('showIndex').checked = defaultSettings.showIndex;
        document.getElementById('compactMode').checked = defaultSettings.compactMode;
        document.getElementById('enableGoogleScholar').checked = defaultSettings.enableSites.googleScholar;
        document.getElementById('enablePubmed').checked = defaultSettings.enableSites.pubmed;
        document.getElementById('enableWos').checked = defaultSettings.enableSites.wos;
        document.getElementById('enableCnki').checked = defaultSettings.enableSites.cnki;
        document.getElementById('enableWanfang').checked = defaultSettings.enableSites.wanfang;

        showNotification('已重置为默认设置', 'success');
    });
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}
