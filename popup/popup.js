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
    const settingInputs = [
        'showIF', 'showJCR', 'showCAS', 'showCCF', 'showIndex', 'compactMode',
        'enableGoogleScholar', 'enablePubmed', 'enableWos', 'enableCnki', 'enableWanfang'
    ];

    settingInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', saveSettings);
        }
    });

    const searchInput = document.getElementById('journalSearch');
    const searchBtn = document.getElementById('searchBtn');

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    document.getElementById('optionsBtn').addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });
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
        showNotification('设置已保存');
    });
}

async function performSearch() {
    const searchInput = document.getElementById('journalSearch');
    const query = searchInput.value.trim();

    if (!query) {
        return;
    }

    const resultContainer = document.getElementById('searchResult');
    resultContainer.innerHTML = '<div class="no-result">查询中...</div>';
    resultContainer.classList.add('active');

    try {
        const response = await chrome.runtime.sendMessage({
            action: 'getJournalInfo',
            data: {
                journalName: query,
                issn: null
            }
        });

        if (response) {
            displaySearchResult(response);
        } else {
            resultContainer.innerHTML = '<div class="no-result">未找到该期刊信息</div>';
        }
    } catch (error) {
        resultContainer.innerHTML = '<div class="no-result">查询失败，请重试</div>';
    }
}

function displaySearchResult(info) {
    const resultContainer = document.getElementById('searchResult');

    const ifValue = info.impactFactor ? info.impactFactor.toFixed(3) : 'N/A';
    const jcrClass = getQuartileClass(info.jcrQuartile);
    const casClass = getCASClass(info.casQuartile);
    const ccfClass = getCCFClass(info.ccfRank);

    let indexBadges = '';
    if (info.isSCI) {
        indexBadges += '<span class="index-badge sci">SCI</span>';
    }
    if (info.isSSCI) {
        indexBadges += '<span class="index-badge ssci">SSCI</span>';
    }
    if (info.isEI) {
        indexBadges += '<span class="index-badge ei">EI</span>';
    }

    let estimatedNote = '';
    if (info.isEstimated) {
        estimatedNote = '<div class="estimated-note">* 数据为估算值，仅供参考</div>';
    }

    resultContainer.innerHTML = `
    <div class="result-card">
      <div class="journal-name">${info.title || 'Unknown Journal'}</div>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">影响因子</span>
          <span class="info-value if">${ifValue}</span>
        </div>
        <div class="info-item">
          <span class="info-label">JCR 分区</span>
          <span class="info-value ${jcrClass}">${info.jcrQuartile || 'N/A'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">中科院分区</span>
          <span class="info-value ${casClass}">${info.casQuartile || 'N/A'}${info.casSubZone ? ' (' + info.casSubZone + ')' : ''}</span>
        </div>
        <div class="info-item">
          <span class="info-label">CCF 分区</span>
          <span class="info-value ${ccfClass}">${info.ccfRank ? 'CCF-' + info.ccfRank : 'N/A'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">学科分类</span>
          <span class="info-value" style="font-size: 11px;">${info.category || 'N/A'}</span>
        </div>
      </div>
      ${indexBadges ? `<div class="index-badges">${indexBadges}</div>` : ''}
      ${estimatedNote}
    </div>
  `;
    resultContainer.classList.add('active');
}

function getQuartileClass(quartile) {
    const classes = {
        'Q1': 'q1',
        'Q2': 'q2',
        'Q3': 'q3',
        'Q4': 'q4'
    };
    return classes[quartile] || '';
}

function getCASClass(quartile) {
    const classes = {
        '1区': 'q1',
        '2区': 'q2',
        '3区': 'q3',
        '4区': 'q4'
    };
    return classes[quartile] || '';
}

function getCCFClass(rank) {
    const classes = {
        'A': 'q1',
        'B': 'q2',
        'C': 'q3'
    };
    return classes[rank] || '';
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
    position: fixed;
    bottom: 60px;
    left: 50%;
    transform: translateX(-50%);
    background: #333;
    color: #fff;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 12px;
    z-index: 1000;
    animation: fadeInOut 2s ease;
  `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInOut {
    0% { opacity: 0; transform: translateX(-50%) translateY(10px); }
    20% { opacity: 1; transform: translateX(-50%) translateY(0); }
    80% { opacity: 1; transform: translateX(-50%) translateY(0); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
  }
`;
document.head.appendChild(style);
