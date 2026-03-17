(function () {
    'use strict';

    const PROCESSED_ATTR = 'data-scholar-index-processed';
    let settings = null;

    async function init() {
        settings = await ScholarIndexUtils.getStoredSettings();

        if (!settings.enableSites.pubmed) {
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
        const results = document.querySelectorAll('article.full-docsum, docsum-wrap');

        results.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });

        const newResults = document.querySelectorAll('.results-article, .docsum-wrap, [data-article-id]');
        newResults.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });
    }

    function processArticlePage() {
        const articlePage = document.querySelector('.article-details, #article-details, .pmc-article');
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

        const titleElement = result.querySelector('.docsum-title, a.docsum-title, .title a');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const citationElement = result.querySelector('.citation, .src, .docsum-citation');
        if (citationElement) {
            const text = citationElement.textContent;

            const parts = text.split('.');
            if (parts.length >= 1) {
                journalInfo.journalName = ScholarIndexUtils.cleanJournalName(parts[0]);
            }

            const yearMatch = text.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        const sourceElement = result.querySelector('.citation-part, .journal-citation');
        if (sourceElement && !journalInfo.journalName) {
            const text = sourceElement.textContent;
            const match = text.match(/^([^,.\d]+)/);
            if (match) {
                journalInfo.journalName = ScholarIndexUtils.cleanJournalName(match[1]);
            }
        }

        const issnElement = result.querySelector('[data-issn], .issn');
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

        const titleElement = article.querySelector('h1.heading-title, .article-title, h1.title');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const journalElement = article.querySelector('.citation-journal, .journal-title, .citation .journal');
        if (journalElement) {
            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(journalElement.textContent);
        }

        if (!journalInfo.journalName) {
            const citationElement = article.querySelector('.citation, .article-citation');
            if (citationElement) {
                const text = citationElement.textContent;
                const match = text.match(/^([^,.\d]+)/);
                if (match) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(match[1]);
                }
            }
        }

        const dateElement = article.querySelector('.citation-date, .pub-date, time');
        if (dateElement) {
            const yearMatch = dateElement.textContent.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        const issnElement = article.querySelector('.issn, [data-issn], .journal-info .issn');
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

        const titleContainer = result.querySelector('.docsum-wrap, .title, .result-title');
        if (titleContainer) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                badge.style.marginLeft = '8px';
                titleContainer.appendChild(badge);
            }
            return;
        }

        const citationElement = result.querySelector('.citation, .src');
        if (citationElement) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                citationElement.parentNode.insertBefore(badge, citationElement.nextSibling);
            }
        }
    }

    function insertBadgeToArticlePage(articlePage, info) {
        const existingBadge = articlePage.querySelector('[data-scholar-index="true"]');
        if (existingBadge) {
            existingBadge.remove();
        }

        const journalSection = articlePage.querySelector('.journal-info, .citation-section, .article-info');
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

        const titleElement = articlePage.querySelector('h1.heading-title, .article-title');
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
