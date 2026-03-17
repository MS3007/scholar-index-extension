(function () {
    'use strict';

    const PROCESSED_ATTR = 'data-scholar-index-processed';
    let settings = null;

    async function init() {
        settings = await ScholarIndexUtils.getStoredSettings();

        if (!settings.enableSites.wanfang) {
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
        const results = document.querySelectorAll('.result-item, .normal-list li, .article-item, [class*="result"]');

        results.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });

        const altResults = document.querySelectorAll('.list-item, .item, .search-result');
        altResults.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processSearchResultItem(result);
        });
    }

    function processArticlePage() {
        const articlePage = document.querySelector('.article-detail, .detail-content, .main-content, #content');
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

        const titleElement = result.querySelector('.title a, .result-title a, a[href*="detail"], h3 a, .name a');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const sourceElement = result.querySelector('.source, .journal, .periodical, [class*="journal"], .result-source');
        if (sourceElement) {
            const text = sourceElement.textContent;
            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(text);
        }

        if (!journalInfo.journalName) {
            const allText = result.textContent;
            const sourceMatch = allText.match(/期刊[：:]\s*([^\s,，;；]+)/);
            if (sourceMatch) {
                journalInfo.journalName = ScholarIndexUtils.cleanJournalName(sourceMatch[1]);
            } else {
                const periodicalMatch = allText.match(/刊名[：:]\s*([^\s,，;；]+)/);
                if (periodicalMatch) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(periodicalMatch[1]);
                }
            }
        }

        if (!journalInfo.journalName) {
            const infoItems = result.querySelectorAll('.info-item, .meta-item, span');
            infoItems.forEach(item => {
                const text = item.textContent.trim();
                if (text.length > 3 && text.length < 50 && !journalInfo.journalName) {
                    if (!text.match(/^\d/) && !text.match(/^[A-Z]{2,}$/) && !text.match(/^\d{4}[-\/]\d{2}/)) {
                        if (!text.match(/作者|年份|页码|卷期/)) {
                            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(text);
                        }
                    }
                }
            });
        }

        const dateElement = result.querySelector('.date, .year, .publish-date, [class*="date"]');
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

        const issnElement = result.querySelector('.issn, [class*="issn"]');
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

        const titleElement = article.querySelector('h1.title, .article-title, .detail-title, h2.title, .name');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const journalElement = article.querySelector('.journal-name, .source-title, [class*="journal"], .periodical-name');
        if (journalElement) {
            journalInfo.journalName = ScholarIndexUtils.cleanJournalName(journalElement.textContent);
        }

        if (!journalInfo.journalName) {
            const sourceRow = article.querySelector('.source, .info-row, .detail-info, .meta-info');
            if (sourceRow) {
                const text = sourceRow.textContent;
                const match = text.match(/期刊[：:]\s*([^\s,，;；]+)/);
                if (match) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(match[1]);
                } else {
                    const periodicalMatch = text.match(/刊名[：:]\s*([^\s,，;；]+)/);
                    if (periodicalMatch) {
                        journalInfo.journalName = ScholarIndexUtils.cleanJournalName(periodicalMatch[1]);
                    } else {
                        const parts = text.split(/[;；,，]/);
                        for (const part of parts) {
                            const cleaned = ScholarIndexUtils.cleanJournalName(part);
                            if (cleaned && cleaned.length > 3 && cleaned.length < 50) {
                                if (!cleaned.match(/^\d/) && !cleaned.match(/^[A-Z]{2,}$/)) {
                                    if (!cleaned.match(/作者|年份|页码|卷期/)) {
                                        journalInfo.journalName = cleaned;
                                        break;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        const dateElement = article.querySelector('.date, .publish-date, [class*="date"]');
        if (dateElement) {
            const yearMatch = dateElement.textContent.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        if (!journalInfo.year) {
            const text = article.textContent;
            const yearMatch = text.match(/\b(19|20)\d{2}\b/);
            if (yearMatch) {
                journalInfo.year = yearMatch[0];
            }
        }

        const issnElement = article.querySelector('.issn, [class*="issn"]');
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

        const titleContainer = result.querySelector('.title, .result-title, .name');
        if (titleContainer) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                badge.style.marginLeft = '8px';
                badge.style.display = 'inline-flex';
                badge.style.verticalAlign = 'middle';
                titleContainer.appendChild(badge);
            }
            return;
        }

        const sourceElement = result.querySelector('.source, .journal, .periodical');
        if (sourceElement) {
            const badge = ScholarIndexUtils.createMiniBadge(info);
            if (badge) {
                badge.style.display = 'block';
                badge.style.marginTop = '5px';
                sourceElement.parentNode.insertBefore(badge, sourceElement.nextSibling);
            }
        }
    }

    function insertBadgeToArticlePage(articlePage, info) {
        const existingBadge = articlePage.querySelector('[data-scholar-index="true"]');
        if (existingBadge) {
            existingBadge.remove();
        }

        const journalSection = articlePage.querySelector('.journal-info, .source-info, .detail-info, .meta-info');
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

        const titleElement = articlePage.querySelector('h1.title, .article-title, .detail-title');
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
