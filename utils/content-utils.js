function createIndexBadge(journalInfo, options = {}) {
    if (!journalInfo) return null;

    const {
        showIF = true,
        showJCR = true,
        showCAS = true,
        showCCF = true,
        showIndex = true,
        compact = false
    } = options;

    const badge = document.createElement('div');
    badge.className = 'scholar-index-badge';
    badge.setAttribute('data-scholar-index', 'true');

    if (compact) {
        badge.classList.add('scholar-index-badge-compact');
    }

    const header = document.createElement('div');
    header.className = 'scholar-index-header';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'scholar-index-title';
    titleSpan.textContent = 'Scholar Index';
    header.appendChild(titleSpan);

    if (journalInfo.isEstimated) {
        const estBadge = document.createElement('span');
        estBadge.className = 'scholar-index-estimated';
        estBadge.textContent = '估算';
        header.appendChild(estBadge);
    }

    badge.appendChild(header);

    if (journalInfo.title) {
        const journalName = document.createElement('div');
        journalName.className = 'scholar-index-journal-name';
        journalName.textContent = journalInfo.title;
        badge.appendChild(journalName);
    }

    const content = document.createElement('div');
    content.className = 'scholar-index-content';

    if (showIF && journalInfo.impactFactor) {
        const ifRow = createBadgeRow('IF', journalInfo.impactFactor.toFixed(3), 'scholar-index-if');
        content.appendChild(ifRow);
    }

    if (showJCR && journalInfo.jcrQuartile) {
        const jcrRow = createBadgeRow('JCR', journalInfo.jcrQuartile, getQuartileClass(journalInfo.jcrQuartile));
        content.appendChild(jcrRow);
    }

    if (showCAS && journalInfo.casQuartile) {
        let casText = journalInfo.casQuartile;
        if (journalInfo.casSubZone) {
            casText += ` (${journalInfo.casSubZone})`;
        }
        const casRow = createBadgeRow('中科院', casText, getCASClass(journalInfo.casQuartile));
        content.appendChild(casRow);
    }

    if (showCCF && journalInfo.ccfRank) {
        const ccfRow = createBadgeRow('CCF', journalInfo.ccfRank, getCCFClass(journalInfo.ccfRank));
        content.appendChild(ccfRow);
    }

    if (showIndex) {
        const indexBadges = document.createElement('div');
        indexBadges.className = 'scholar-index-badges';

        if (journalInfo.isSCI) {
            indexBadges.appendChild(createIndexTag('SCI', 'scholar-index-sci'));
        }
        if (journalInfo.isSSCI) {
            indexBadges.appendChild(createIndexTag('SSCI', 'scholar-index-ssci'));
        }
        if (journalInfo.isEI) {
            indexBadges.appendChild(createIndexTag('EI', 'scholar-index-ei'));
        }

        if (indexBadges.children.length > 0) {
            content.appendChild(indexBadges);
        }
    }

    badge.appendChild(content);

    return badge;
}

function createBadgeRow(label, value, valueClass) {
    const row = document.createElement('div');
    row.className = 'scholar-index-row';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'scholar-index-label';
    labelSpan.textContent = label;

    const valueSpan = document.createElement('span');
    valueSpan.className = `scholar-index-value ${valueClass}`;
    valueSpan.textContent = value;

    row.appendChild(labelSpan);
    row.appendChild(valueSpan);

    return row;
}

function createIndexTag(text, className) {
    const tag = document.createElement('span');
    tag.className = `scholar-index-tag ${className}`;
    tag.textContent = text;
    return tag;
}

function getQuartileClass(quartile) {
    const classes = {
        'Q1': 'scholar-quartile-q1',
        'Q2': 'scholar-quartile-q2',
        'Q3': 'scholar-quartile-q3',
        'Q4': 'scholar-quartile-q4'
    };
    return classes[quartile] || '';
}

function getCASClass(quartile) {
    const classes = {
        '1区': 'scholar-cas-q1',
        '2区': 'scholar-cas-q2',
        '3区': 'scholar-cas-q3',
        '4区': 'scholar-cas-q4'
    };
    return classes[quartile] || '';
}

function getCCFClass(rank) {
    const classes = {
        'A': 'scholar-ccf-a',
        'B': 'scholar-ccf-b',
        'C': 'scholar-ccf-c'
    };
    return classes[rank] || '';
}

function createMiniBadge(journalInfo) {
    if (!journalInfo) return null;

    const badge = document.createElement('span');
    badge.className = 'scholar-mini-badge';
    badge.setAttribute('data-scholar-index', 'true');

    const ifSpan = document.createElement('span');
    ifSpan.className = 'scholar-mini-if';
    ifSpan.textContent = `IF: ${journalInfo.impactFactor.toFixed(2)}`;
    badge.appendChild(ifSpan);

    if (journalInfo.jcrQuartile) {
        const jcrSpan = document.createElement('span');
        jcrSpan.className = `scholar-mini-quartile ${getQuartileClass(journalInfo.jcrQuartile)}`;
        jcrSpan.textContent = journalInfo.jcrQuartile;
        badge.appendChild(jcrSpan);
    }

    if (journalInfo.casQuartile) {
        const casSpan = document.createElement('span');
        casSpan.className = `scholar-mini-cas ${getCASClass(journalInfo.casQuartile)}`;
        casSpan.textContent = journalInfo.casQuartile;
        badge.appendChild(casSpan);
    }

    if (journalInfo.ccfRank) {
        const ccfSpan = document.createElement('span');
        ccfSpan.className = `scholar-mini-ccf ${getCCFClass(journalInfo.ccfRank)}`;
        ccfSpan.textContent = `CCF-${journalInfo.ccfRank}`;
        badge.appendChild(ccfSpan);
    }

    if (journalInfo.isSCI) {
        const sciSpan = document.createElement('span');
        sciSpan.className = 'scholar-mini-index scholar-index-sci';
        sciSpan.textContent = 'SCI';
        badge.appendChild(sciSpan);
    }

    badge.addEventListener('mouseenter', () => {
        showTooltip(badge, journalInfo);
    });

    badge.addEventListener('mouseleave', () => {
        hideTooltip();
    });

    return badge;
}

let currentTooltip = null;

function showTooltip(element, journalInfo) {
    hideTooltip();

    const tooltip = document.createElement('div');
    tooltip.className = 'scholar-index-tooltip';
    tooltip.setAttribute('data-scholar-tooltip', 'true');

    const content = createIndexBadge(journalInfo);
    if (content) {
        tooltip.appendChild(content);
    }

    document.body.appendChild(tooltip);

    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    let top = rect.bottom + 5;
    let left = rect.left;

    if (left + tooltipRect.width > window.innerWidth) {
        left = window.innerWidth - tooltipRect.width - 10;
    }

    if (top + tooltipRect.height > window.innerHeight + window.scrollY) {
        top = rect.top - tooltipRect.height - 5;
    }

    tooltip.style.top = `${top + window.scrollY}px`;
    tooltip.style.left = `${left}px`;

    currentTooltip = tooltip;
}

function hideTooltip() {
    if (currentTooltip) {
        currentTooltip.remove();
        currentTooltip = null;
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
function extractISSN(text) {
    if (!text) return null;

    const issnPattern = /\b(\d{4})[-\s]?(\d{3}[\dXx])\b/i;
    const match = text.match(issnPattern);
    if (match) {
        return `${match[1]}-${match[2]}`;
    }
    return null;
}
function cleanJournalName(name) {
    if (!name) return '';

    return name
        .replace(/^[\s\[\(]+|[\s\]\)]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}
function isElementVisible(element) {
    if (!element) return false;

    const rect = element.getBoundingClientRect();
    return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}
function waitForElement(selector, timeout = 10000) {
    return new Promise((resolve, reject) => {
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }

        const observer = new MutationObserver((mutations, obs) => {
            const element = document.querySelector(selector);
            if (element) {
                obs.disconnect();
                resolve(element);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element ${selector} not found within ${timeout}ms`));
        }, timeout);
    });
}
function observePageChanges(callback, options = {}) {
    const {
        childList = true,
        subtree = true,
        attributes = false,
        debounceMs = 300
    } = options;

    const debouncedCallback = debounce(callback, debounceMs);

    const observer = new MutationObserver((mutations) => {
        let shouldProcess = false;

        for (const mutation of mutations) {
            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                shouldProcess = true;
                break;
            }
            if (mutation.type === 'attributes') {
                shouldProcess = true;
                break;
            }
        }

        if (shouldProcess) {
            debouncedCallback();
        }
    });

    observer.observe(document.body, {
        childList,
        subtree,
        attributes
    });

    return observer;
}
function sendMessage(message) {
    return new Promise((resolve, reject) => {
        if (typeof chrome !== 'undefined' && chrome.runtime) {
            chrome.runtime.sendMessage(message, (response) => {
                if (chrome.runtime.lastError) {
                    reject(chrome.runtime.lastError);
                } else {
                    resolve(response);
                }
            });
        } else {
            reject(new Error('Chrome runtime not available'));
        }
    });
}
function getStoredSettings() {
    return new Promise((resolve) => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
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
                resolve(items);
            });
        } else {
            resolve({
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
            });
        }
    });
}
if (typeof window !== 'undefined') {
    window.ScholarIndexUtils = {
        createIndexBadge,
        createMiniBadge,
        createBadgeRow,
        createIndexTag,
        getQuartileClass,
        getCASClass,
        getCCFClass,
        debounce,
        extractISSN,
        cleanJournalName,
        isElementVisible,
        waitForElement,
        observePageChanges,
        sendMessage,
        getStoredSettings,
        showTooltip,
        hideTooltip
    };
}
