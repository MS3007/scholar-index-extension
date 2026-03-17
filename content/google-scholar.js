(function () {
    'use strict';

    const PROCESSED_ATTR = 'data-scholar-index-processed';
    let settings = null;

    async function init() {
        settings = await ScholarIndexUtils.getStoredSettings();

        if (!settings.enableSites.googleScholar) {
            return;
        }

        processSearchResults();

        ScholarIndexUtils.observePageChanges(processSearchResults);
    }

    function processSearchResults() {
        const results = document.querySelectorAll('.gs_r.gs_or.gs_scl');

        results.forEach(result => {
            if (result.hasAttribute(PROCESSED_ATTR)) {
                return;
            }
            result.setAttribute(PROCESSED_ATTR, 'true');

            processResultItem(result);
        });
    }

    async function processResultItem(result) {
        const titleElement = result.querySelector('.gs_rt');
        if (!titleElement) return;

        const journalInfo = extractJournalInfo(result);
        if (!journalInfo || !journalInfo.journalName) return;

        const info = await fetchJournalIndex(journalInfo);
        if (!info) return;

        insertIndexBadge(result, info);
    }

    function extractJournalInfo(result) {
        const journalInfo = {
            title: '',
            journalName: '',
            year: '',
            issn: null
        };

        const titleElement = result.querySelector('.gs_rt a, .gs_rt .gs_ctu a, .gs_rt .gs_ctc a');
        if (titleElement) {
            journalInfo.title = titleElement.textContent.trim();
        }

        const gsRsElement = result.querySelector('.gs_a');
        if (gsRsElement) {
            const gsRsText = gsRsElement.textContent;

            const parts = gsRsText.split(' - ');
            if (parts.length >= 2) {
                const journalPart = parts[1].trim();
                const journalMatch = journalPart.match(/^([^,]+)/);
                if (journalMatch) {
                    journalInfo.journalName = ScholarIndexUtils.cleanJournalName(journalMatch[1]);
                }

                const yearMatch = gsRsText.match(/\b(19|20)\d{2}\b/);
                if (yearMatch) {
                    journalInfo.year = yearMatch[0];
                }
            }

            const issn = ScholarIndexUtils.extractISSN(gsRsText);
            if (issn) {
                journalInfo.issn = issn;
            }
        }

        const gsFElement = result.querySelector('.gs_f .gs_ggsS');
        if (gsFElement && !journalInfo.journalName) {
            const text = gsFElement.textContent;
            const lines = text.split('\n');
            for (const line of lines) {
                const cleaned = ScholarIndexUtils.cleanJournalName(line);
                if (cleaned && cleaned.length > 3) {
                    journalInfo.journalName = cleaned;
                    break;
                }
            }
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

    function insertIndexBadge(result, info) {
        const existingBadge = result.querySelector('[data-scholar-index="true"]');
        if (existingBadge) {
            existingBadge.remove();
        }

        const gsRt = result.querySelector('.gs_rt');
        if (!gsRt) return;

        const badge = ScholarIndexUtils.createMiniBadge(info);
        if (!badge) return;

        gsRt.style.display = 'flex';
        gsRt.style.flexWrap = 'wrap';
        gsRt.style.alignItems = 'center';
        gsRt.style.gap = '8px';

        gsRt.appendChild(badge);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
