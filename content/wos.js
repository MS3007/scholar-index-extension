(function () {
    'use strict';

    const PROCESSED_ATTR = 'data-scholar-index-processed';
    let settings = null;

    async function init() {
        settings = await ScholarIndexUtils.getStoredSettings();

        if (!settings.enableSites.wos) {
            return;
        }

        processSearchResults();

        ScholarIndexUtils.observePageChanges(processSearchResults);
    }

    function processSearchResults() {
        processSearchList();
        processArticlePage();
    }

    function processSearchList() {
        const results = document.querySelectorAll('.search-results-item, .results-record, [data-testid="search-result-item"]');

        results.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });

        const altResults = document.querySelectorAll('.record, .result-item, .search-result');
        altResults.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });
    }

    function processArticlePage() {
        const articlePage = document.querySelector('.record-content, .article-details, .full-record');
        if (!articlePage) return;

        if (articlePage.hasAttribute(PROCESSED_ATTR)) {
            return;
        }
        articlePage.setAttribute(PROCESSED_ATTR, 'true');

        processArticleDetails(articlePage);
    }

    async function processSearchResultItem(result) {
        const journalInfo = extractJournalInfoFromSearchResult(result);
        if (!journalInfo || !journalInfo.journalName) return;

        const info = await fetchJournalIndex(journalInfo);
        if (!info) return;

        insertBadgeToSearchResult(result, info);
    }

    function extractJournalInfoFromSearchResult(result) {
        const journalInfo = {
            title: '',
            journalName: '',
            year: '',
            issn: null
        };

        const titleElement = result.querySelector('.title, .record-title, a[data-testid="record-title-link"], .search-result-title a');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const sourceElement = result.querySelector('.source, .journal, .source-title, [data-testid="source-title"]');
        if (sourceElement) {
            const text = sourceElement.textContent;
            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(text);
        }

        if (!journalInfo.journalName) {
            const sourceInfo = result.querySelector('.source-info, .publication-info');
            if (sourceInfo) {
                const text = sourceInfo.textContent;
                const parts = text.split(/[,.]/);
                if (parts.length > 0) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(parts[0]);
                }
            }
        }

        const dateElement = result.querySelector('.date, .pub-date, [data-testid="publication-date"]');
        if (dateElement) {
            const yearMatch = dateElement.textContent.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        if (!journalInfo.year) {
            const text = result.textContent;
            const yearMatch = text.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        const issnElement = result.querySelector('.issn, [data-testid="issn"]');
        if (issnElement) {
            journalInfo.issn = ScholarIndexUtils.extractISSN(issnElement.textContent);
        }

        return journalInfo;
    }

    async function processArticleDetails(articlePage) {
        const journalInfo = extractJournalInfoFromArticle(articlePage);
        if (!journalInfo || !journalInfo.journalName) return;

        const info = await fetchJournalIndex(journalInfo);
        if (!info) return;

        insertBadgeToArticlePage(articlePage, info);
    }

    function extractJournalInfoFromArticle(article) {
        const journalInfo = {
            title: '',
            journalName: '',
            year: '',
            issn: null
        };

        const titleElement = article.querySelector('h1.title, .record-title, [data-testid="title"]');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const journalElement = article.querySelector('.journal-title, .source-title, [data-testid="journal-title"]');
        if (journalElement) {
            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(journalElement.textContent);
        }

        if (!journalInfo.journalName) {
            const sourceRow = article.querySelector('.source-row, .publication-info');
            if (sourceRow) {
                const text = sourceRow.textContent;
                const match = text.match(/^([^,.\d]+)/);
                if (match) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(match[1]);
                }
            }
        }

        const dateElement = article.querySelector('.pub-date, [data-testid="publication-date"], .date');
        if (dateElement) {
            const yearMatch = dateElement.textContent.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        const issnElement = article.querySelector('.issn, [data-testid="issn"], .journal-issn');
        if (issnElement) {
            journalInfo.issn = ScholarIndexUtils.extractISSN(issnElement.textContent);
        }

        return journalInfo;
    }

    async function fetchJournalIndex(journalInfo) {
        try {
            const response = await ScholarIndexUtils.sendMessage({
                action: 'getJournalInfo',
                data: journalInfo
            });
            return response;
        } catch (error) {
            console.error('Failed to fetch journal index:', error);
            return null;
        }
    }

    function insertBadgeToSearchResult(result, info) {
        const existingBadge = result.querySelector('[data-scholar-index="true"]');
        if (existingBadge) {
            existingBadge.remove();
        }

        const titleContainer = result.querySelector('.title, .record-title, .search-result-title');
        if (titleContainer) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                badge.style.marginLeft = '8px';
                badge.style.display = 'inline-flex';
                titleContainer.appendChild(badge);
            }
            return;
        }

        const sourceElement = result.querySelector('.source, .journal, .source-info');
        if (sourceElement) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                sourceElement.parentNode.insertBefore(badge, sourceElement.nextSibling);
            }
        }
    }

    function insertBadgeToArticlePage(articlePage, info) {
        const existingBadge = articlePage.querySelector('[data-scholar-index="true"]');
        if (existingBadge) {
            existingBadge.remove();
        }

        const journalSection = articlePage.querySelector('.journal-info, .source-info, .publication-info');
        if (journalSection) {
            const badge = ScholarIndexUtils.createIndexBadge(info, {
                showIF: settings.showIF,
                showJCR: settings.showJCR,
                showCAS: settings.showCAS,
                showIndex: settings.showIndex,
                compact: settings.compactMode
            });
            if (badge) {
                journalSection.appendChild(badge);
            }
            return;
        }

        const titleElement = articlePage.querySelector('h1.title, .record-title');
        if (titleElement) {
            const badge = ScholarIndexUtils.createIndexBadge(info, {
                showIF: settings.showIF,
                showJCR: settings.showJCR,
                showCAS: settings.showCAS,
                showIndex: settings.showIndex,
                compact: settings.compactMode
            });
            if (badge) {
                titleElement.parentNode.insertBefore(badge, titleElement.nextSibling);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
