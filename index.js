(() => {
    const EXTENSION_KEY = 'fantasy_name_generators';
    const BASE_ORIGIN = 'https://www.fantasynamegenerators.com';
    const DEFAULT_URL = `${BASE_ORIGIN}/`;
    const PANEL_ID = 'fng-floating-panel';
    const SETTINGS_DRAWER_ID = 'fng-settings-drawer';
    const WAND_ITEM_ID = 'fng-wand-menu-item';

    const DEFAULT_SETTINGS = {
        defaultUrl: DEFAULT_URL,
        lastUrl: DEFAULT_URL,
        bookmarks: [
            { label: 'Home', url: DEFAULT_URL },
        ],
        panelBounds: {
            width: 920,
            height: 680,
            top: null,
            left: null,
        },
        showNotice: true,
    };

    let initialized = false;
    let popupWindowRef = null;

    function getCtx() {
        return SillyTavern.getContext();
    }

    function getSettings() {
        const { extensionSettings } = getCtx();
        if (!extensionSettings[EXTENSION_KEY]) {
            extensionSettings[EXTENSION_KEY] = structuredClone(DEFAULT_SETTINGS);
        }
        const s = extensionSettings[EXTENSION_KEY];
        if (!s.defaultUrl) s.defaultUrl = DEFAULT_URL;
        if (!s.lastUrl) s.lastUrl = s.defaultUrl;
        if (!Array.isArray(s.bookmarks) || s.bookmarks.length === 0) {
            s.bookmarks = [{ label: 'Home', url: DEFAULT_URL }];
        }
        if (!s.panelBounds) {
            s.panelBounds = structuredClone(DEFAULT_SETTINGS.panelBounds);
        }
        if (typeof s.showNotice !== 'boolean') {
            s.showNotice = true;
        }
        return s;
    }

    function saveSettings() {
        getCtx().saveSettingsDebounced();
    }

    /**
     * Normalizes either a full fantasynamegenerators.com URL or a relative path
     * like "elf-names.php" into a safe HTTPS URL on www.fantasynamegenerators.com.
     * @param {string} raw
     * @returns {string|null}
     */
    function normalizeFngUrl(raw) {
        const trimmed = (raw ?? '').trim();
        if (!trimmed) {
            return DEFAULT_URL;
        }

        try {
            if (/^https?:\/\//i.test(trimmed)) {
                const parsed = new URL(trimmed);
                const host = parsed.hostname.toLowerCase();
                if ((host === 'www.google.com' || host === 'google.com') && parsed.pathname === '/url') {
                    const target = parsed.searchParams.get('q') || parsed.searchParams.get('url');
                    return target ? normalizeFngUrl(target) : null;
                }
                if (host !== 'www.fantasynamegenerators.com' && host !== 'fantasynamegenerators.com') {
                    return null;
                }
                return `${BASE_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
            }

            if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
                return null;
            }

            let cleanPath = trimmed
                .replace(/^(?:www\.)?fantasynamegenerators\.com\s*(?:>|\/)\s*/i, '')
                .replace(/^\/+/, '');

            if (!cleanPath) {
                return DEFAULT_URL;
            }

            if (!/[/?#]/.test(cleanPath) && !/\.[a-z0-9]{1,6}$/i.test(cleanPath)) {
                cleanPath = `${cleanPath.toLowerCase().replace(/\s+/g, '-')}.php`;
            }

            return `${BASE_ORIGIN}/${cleanPath}`;
        } catch {
            return null;
        }
    }

    function openInPopupWindow(targetUrl) {
        const url = normalizeFngUrl(targetUrl || getSettings().lastUrl) || DEFAULT_URL;
        const width = Math.min(1100, Math.max(760, window.screen.availWidth - 120));
        const height = Math.min(820, Math.max(600, window.screen.availHeight - 120));
        const left = Math.max(0, Math.round((window.screen.availWidth - width) / 2));
        const top = Math.max(0, Math.round((window.screen.availHeight - height) / 2));

        const features = `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
        if (popupWindowRef && !popupWindowRef.closed) {
            popupWindowRef.location.href = url;
            popupWindowRef.focus();
        } else {
            popupWindowRef = window.open(url, 'sillytavern_fng_popup', features);
            if (!popupWindowRef) {
                toastr.warning('Popup blocked by browser. Please allow popups for SillyTavern.');
            }
        }
    }

    function createIcon(className) {
        const icon = document.createElement('i');
        icon.className = className;
        icon.setAttribute('aria-hidden', 'true');
        return icon;
    }

    function renderBookmarks() {
        const bar = document.getElementById('fng-bookmarks-bar');
        if (!bar) return;

        bar.replaceChildren();
        const settings = getSettings();

        settings.bookmarks.forEach((bm, index) => {
            const chip = document.createElement('div');
            chip.className = 'fng-bookmark-chip';

            const goBtn = document.createElement('button');
            goBtn.type = 'button';
            goBtn.className = 'fng-bookmark-go menu_button';
            goBtn.textContent = bm.label;
            goBtn.title = bm.url;
            goBtn.addEventListener('click', () => navigatePanel(bm.url));
            chip.appendChild(goBtn);

            if (index > 0) {
                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'fng-bookmark-del';
                delBtn.title = 'Remove bookmark';
                delBtn.textContent = '×';
                delBtn.addEventListener('click', () => {
                    settings.bookmarks.splice(index, 1);
                    saveSettings();
                    renderBookmarks();
                });
                chip.appendChild(delBtn);
            }

            bar.appendChild(chip);
        });
    }

    function clampPanelToViewport(panel) {
        const rect = panel.getBoundingClientRect();
        const maxLeft = Math.max(0, window.innerWidth - Math.min(rect.width, window.innerWidth));
        const maxTop = Math.max(0, window.innerHeight - Math.min(rect.height, window.innerHeight));

        const currentLeft = parseFloat(panel.style.left);
        const currentTop = parseFloat(panel.style.top);

        if (!Number.isNaN(currentLeft)) {
            panel.style.left = `${Math.min(Math.max(0, currentLeft), maxLeft)}px`;
        }
        if (!Number.isNaN(currentTop)) {
            panel.style.top = `${Math.min(Math.max(0, currentTop), maxTop)}px`;
        }
    }

    function applySavedBounds(panel) {
        const { panelBounds } = getSettings();
        const w = Math.min(panelBounds.width || 920, window.innerWidth - 24);
        const h = Math.min(panelBounds.height || 680, window.innerHeight - 24);
        panel.style.width = `${Math.max(320, w)}px`;
        panel.style.height = `${Math.max(260, h)}px`;

        if (typeof panelBounds.left === 'number' && typeof panelBounds.top === 'number') {
            panel.style.left = `${panelBounds.left}px`;
            panel.style.top = `${panelBounds.top}px`;
            clampPanelToViewport(panel);
        } else {
            panel.style.left = `${Math.max(12, Math.round((window.innerWidth - w) / 2))}px`;
            panel.style.top = `${Math.max(12, Math.round((window.innerHeight - h) / 2))}px`;
        }
    }

    function persistPanelBounds(panel) {
        if (panel.classList.contains('fng-minimized') || panel.style.display === 'none') {
            return;
        }
        const rect = panel.getBoundingClientRect();
        const settings = getSettings();
        settings.panelBounds = {
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            left: Math.round(rect.left),
            top: Math.round(rect.top),
        };
        saveSettings();
    }

    function makePanelDraggable(panel, header) {
        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;

        header.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button')) return;
            dragging = true;
            panel.classList.add('fng-dragging');
            const rect = panel.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            header.setPointerCapture(e.pointerId);
        });

        header.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
            const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
            const nextLeft = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
            const nextTop = Math.min(Math.max(0, e.clientY - offsetY), maxTop);
            panel.style.left = `${nextLeft}px`;
            panel.style.top = `${nextTop}px`;
        });

        const stopDrag = (e) => {
            if (!dragging) return;
            dragging = false;
            panel.classList.remove('fng-dragging');
            try {
                header.releasePointerCapture(e.pointerId);
            } catch {
                // Ignore if already released
            }
            persistPanelBounds(panel);
        };

        header.addEventListener('pointerup', stopDrag);
        header.addEventListener('pointercancel', stopDrag);
    }

    function createOrGetPanel() {
        const existing = document.getElementById(PANEL_ID);
        if (existing) return existing;

        const settings = getSettings();

        const panel = document.createElement('section');
        panel.id = PANEL_ID;
        panel.className = 'fng-panel';
        panel.style.display = 'none';
        panel.setAttribute('aria-label', 'Fantasy Name Generators');

        // Header
        const header = document.createElement('div');
        header.id = 'fng-panel-header';
        header.className = 'fng-panel-header';

        const titleWrap = document.createElement('div');
        titleWrap.className = 'fng-panel-title';
        titleWrap.appendChild(createIcon('fa-solid fa-dice-d20'));
        const titleText = document.createElement('span');
        titleText.textContent = 'Fantasy Name Generators';
        titleWrap.appendChild(titleText);

        const headerActions = document.createElement('div');
        headerActions.className = 'fng-header-actions';

        const popupBtn = document.createElement('button');
        popupBtn.type = 'button';
        popupBtn.className = 'menu_button fng-btn-compact';
        popupBtn.title = 'Open current page in a standalone popup window (bypasses iframe restrictions)';
        popupBtn.appendChild(createIcon('fa-solid fa-up-right-from-square'));
        const popupLabel = document.createElement('span');
        popupLabel.textContent = 'Popup Window';
        popupBtn.appendChild(popupLabel);
        popupBtn.addEventListener('click', () => {
            const urlInput = document.getElementById('fng-url-input');
            openInPopupWindow(urlInput?.value || getSettings().lastUrl);
        });

        const minBtn = document.createElement('button');
        minBtn.type = 'button';
        minBtn.className = 'menu_button fng-icon-btn';
        minBtn.title = 'Minimize / Restore';
        minBtn.appendChild(createIcon('fa-solid fa-window-minimize'));
        minBtn.addEventListener('click', () => {
            if (!panel.classList.contains('fng-minimized')) {
                persistPanelBounds(panel);
                panel.classList.add('fng-minimized');
                clampPanelToViewport(panel);
            } else {
                panel.classList.remove('fng-minimized');
                applySavedBounds(panel);
            }
        });

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'menu_button fng-icon-btn';
        closeBtn.title = 'Close';
        closeBtn.appendChild(createIcon('fa-solid fa-xmark'));
        closeBtn.addEventListener('click', () => {
            persistPanelBounds(panel);
            panel.style.display = 'none';
        });

        headerActions.append(popupBtn, minBtn, closeBtn);
        header.append(titleWrap, headerActions);

        // Navigation toolbar
        const toolbar = document.createElement('div');
        toolbar.className = 'fng-toolbar';

        const homeBtn = document.createElement('button');
        homeBtn.type = 'button';
        homeBtn.className = 'menu_button fng-icon-btn';
        homeBtn.title = 'Home (fantasynamegenerators.com)';
        homeBtn.appendChild(createIcon('fa-solid fa-house'));
        homeBtn.addEventListener('click', () => navigatePanel(DEFAULT_URL));

        const reloadBtn = document.createElement('button');
        reloadBtn.type = 'button';
        reloadBtn.className = 'menu_button fng-icon-btn';
        reloadBtn.title = 'Reload frame';
        reloadBtn.appendChild(createIcon('fa-solid fa-rotate-right'));
        reloadBtn.addEventListener('click', () => {
            const iframe = document.getElementById('fng-iframe');
            const input = document.getElementById('fng-url-input');
            if (iframe) {
                const target = normalizeFngUrl(input?.value || getSettings().lastUrl) || DEFAULT_URL;
                iframe.src = target;
            }
        });

        const urlInput = document.createElement('input');
        urlInput.id = 'fng-url-input';
        urlInput.type = 'text';
        urlInput.className = 'text_pole fng-url-input';
        urlInput.placeholder = 'Path, slug (e.g. english-renaissance-names), or drop link here...';
        urlInput.value = settings.lastUrl;
        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                navigatePanel(urlInput.value);
            }
        });
        urlInput.addEventListener('drop', (e) => {
            const dropped = e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain');
            if (!dropped) return;
            const firstLine = dropped.split(/\r?\n/).find((line) => line && !line.startsWith('#'));
            if (firstLine && normalizeFngUrl(firstLine)) {
                e.preventDefault();
                navigatePanel(firstLine);
            }
        });

        const goBtn = document.createElement('button');
        goBtn.type = 'button';
        goBtn.className = 'menu_button fng-btn-compact';
        goBtn.textContent = 'Go';
        goBtn.addEventListener('click', () => navigatePanel(urlInput.value));

        const addBookmarkBtn = document.createElement('button');
        addBookmarkBtn.type = 'button';
        addBookmarkBtn.className = 'menu_button fng-btn-compact';
        addBookmarkBtn.title = 'Bookmark URL currently in the address bar';
        addBookmarkBtn.appendChild(createIcon('fa-regular fa-star'));
        const bmSpan = document.createElement('span');
        bmSpan.textContent = 'Bookmark';
        addBookmarkBtn.appendChild(bmSpan);
        addBookmarkBtn.addEventListener('click', async () => {
            const target = normalizeFngUrl(urlInput.value);
            if (!target) {
                toastr.warning('Enter a valid fantasynamegenerators.com URL or path first.');
                return;
            }
            const suggested = target
                .replace(BASE_ORIGIN, '')
                .replace(/^\/+|(\.php|\.html)$/gi, '') || 'Generator';

            let label = null;
            const { Popup } = getCtx();
            if (Popup?.show?.input) {
                label = await Popup.show.input('Bookmark Name', 'Enter a short label for this generator:', suggested);
            } else {
                label = window.prompt('Enter a short label for this generator:', suggested);
            }
            if (!label || !label.trim()) return;

            const currentSettings = getSettings();
            currentSettings.bookmarks.push({ label: label.trim(), url: target });
            saveSettings();
            renderBookmarks();
            toastr.success('Bookmark added.');
        });

        toolbar.append(homeBtn, reloadBtn, urlInput, goBtn, addBookmarkBtn);

        // Bookmarks bar
        const bookmarksBar = document.createElement('div');
        bookmarksBar.id = 'fng-bookmarks-bar';
        bookmarksBar.className = 'fng-bookmarks-bar';

        // Dismissible helper notice
        const notice = document.createElement('div');
        notice.id = 'fng-notice';
        notice.className = 'fng-notice';
        if (!settings.showNotice) {
            notice.style.display = 'none';
        }
        const noticeText = document.createElement('span');
        noticeText.textContent = 'Tip: Search results open in new tabs (blocked in frames). Drag a result onto the address bar or type its slug (e.g. english-renaissance-names), or use "Popup Window".';
        const noticeClose = document.createElement('button');
        noticeClose.type = 'button';
        noticeClose.className = 'fng-notice-close';
        noticeClose.title = 'Dismiss tip';
        noticeClose.textContent = '×';
        noticeClose.addEventListener('click', () => {
            notice.style.display = 'none';
            getSettings().showNotice = false;
            saveSettings();
        });
        notice.append(noticeText, noticeClose);

        // Iframe wrapper
        const iframeWrap = document.createElement('div');
        iframeWrap.className = 'fng-iframe-wrap';

        const iframe = document.createElement('iframe');
        iframe.id = 'fng-iframe';
        iframe.className = 'fng-iframe';
        iframe.title = 'Fantasy Name Generators';
        iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');

        iframeWrap.appendChild(iframe);

        const fabBtn = document.createElement('button');
        fabBtn.id = 'fng-minimized-fab';
        fabBtn.type = 'button';
        fabBtn.className = 'fng-minimized-fab';
        fabBtn.title = 'Restore Fantasy Name Generators (drag to move)';
        fabBtn.setAttribute('aria-label', 'Restore Fantasy Name Generators');
        fabBtn.appendChild(createIcon('fa-solid fa-dice-d20'));

        let fabDragging = false;
        let fabMoved = false;
        let fabStartX = 0;
        let fabStartY = 0;
        let fabOffsetX = 0;
        let fabOffsetY = 0;

        fabBtn.addEventListener('pointerdown', (e) => {
            fabDragging = true;
            fabMoved = false;
            fabStartX = e.clientX;
            fabStartY = e.clientY;
            const rect = panel.getBoundingClientRect();
            fabOffsetX = e.clientX - rect.left;
            fabOffsetY = e.clientY - rect.top;
            fabBtn.setPointerCapture(e.pointerId);
        });

        fabBtn.addEventListener('pointermove', (e) => {
            if (!fabDragging) return;
            if (!fabMoved && Math.hypot(e.clientX - fabStartX, e.clientY - fabStartY) > 5) {
                fabMoved = true;
                panel.classList.add('fng-dragging');
            }
            if (!fabMoved) return;
            const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
            const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
            panel.style.left = `${Math.min(Math.max(0, e.clientX - fabOffsetX), maxLeft)}px`;
            panel.style.top = `${Math.min(Math.max(0, e.clientY - fabOffsetY), maxTop)}px`;
        });

        const stopFab = (e) => {
            if (!fabDragging) return;
            fabDragging = false;
            panel.classList.remove('fng-dragging');
            try {
                fabBtn.releasePointerCapture(e.pointerId);
            } catch {
                // Ignore if already released
            }
            if (!fabMoved && e.type === 'pointerup') {
                panel.classList.remove('fng-minimized');
                applySavedBounds(panel);
            }
        };

        fabBtn.addEventListener('pointerup', stopFab);
        fabBtn.addEventListener('pointercancel', stopFab);
        fabBtn.addEventListener('click', (e) => {
            if (e.detail === 0) {
                panel.classList.remove('fng-minimized');
                applySavedBounds(panel);
            }
        });

        panel.append(header, toolbar, bookmarksBar, notice, iframeWrap, fabBtn);
        document.body.appendChild(panel);

        applySavedBounds(panel);
        renderBookmarks();
        makePanelDraggable(panel, header);

        // Save bounds when user finishes resizing
        panel.addEventListener('pointerup', () => persistPanelBounds(panel));
        window.addEventListener('resize', () => {
            if (panel.style.display !== 'none') {
                clampPanelToViewport(panel);
            }
        });

        return panel;
    }

    function navigatePanel(rawInput) {
        const normalized = normalizeFngUrl(rawInput);
        if (!normalized) {
            toastr.warning('Only fantasynamegenerators.com URLs or relative page paths are allowed.');
            return;
        }

        const panel = createOrGetPanel();
        const iframe = document.getElementById('fng-iframe');
        const urlInput = document.getElementById('fng-url-input');

        if (urlInput) {
            urlInput.value = normalized;
        }
        if (iframe) {
            iframe.src = normalized;
        }

        const settings = getSettings();
        settings.lastUrl = normalized;
        saveSettings();

        const wasMinimized = panel.classList.contains('fng-minimized');
        panel.classList.remove('fng-minimized');
        panel.style.display = 'flex';
        if (wasMinimized) {
            applySavedBounds(panel);
        } else {
            clampPanelToViewport(panel);
        }
    }

    function openPanel(optionalUrl = null) {
        const panel = createOrGetPanel();
        const iframe = document.getElementById('fng-iframe');
        const targetUrl = optionalUrl
            ? normalizeFngUrl(optionalUrl)
            : (getSettings().lastUrl || getSettings().defaultUrl || DEFAULT_URL);

        if (optionalUrl && !targetUrl) {
            toastr.warning('Only fantasynamegenerators.com URLs or relative page paths are allowed.');
            return;
        }

        const wasMinimized = panel.classList.contains('fng-minimized');
        panel.classList.remove('fng-minimized');
        panel.style.display = 'flex';
        if (wasMinimized) {
            applySavedBounds(panel);
        } else {
            clampPanelToViewport(panel);
        }

        if (optionalUrl || !iframe.getAttribute('src')) {
            navigatePanel(targetUrl);
        }
    }

    function togglePanel() {
        const panel = document.getElementById(PANEL_ID);
        if (panel && panel.style.display !== 'none' && !panel.classList.contains('fng-minimized')) {
            persistPanelBounds(panel);
            panel.style.display = 'none';
            return;
        }
        openPanel();
    }

    function registerWandButton() {
        const ctx = getCtx();

        // Preferred API on SillyTavern 1.20.0+
        if (typeof ctx.actions?.register === 'function') {
            ctx.actions.register('fantasy-name-generators:open', {
                place: 'wand',
                label: 'Fantasy Name Generators',
                icon: 'fa-dice-d20',
                run: () => togglePanel(),
            });
            return;
        }

        // Fallback for older SillyTavern versions
        const menu = document.getElementById('extensionsMenu');
        if (!menu || document.getElementById(WAND_ITEM_ID)) return;

        const item = document.createElement('div');
        item.id = WAND_ITEM_ID;
        item.className = 'list-group-item flex-container flexGap5';
        const iconDiv = document.createElement('div');
        iconDiv.className = 'extensionsMenuExtensionButton fa-solid fa-dice-d20';
        const labelSpan = document.createElement('span');
        labelSpan.textContent = 'Fantasy Name Generators';
        item.append(iconDiv, labelSpan);
        item.addEventListener('click', () => togglePanel());
        menu.appendChild(item);
    }

    function registerSettingsDrawer() {
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!container || document.getElementById(SETTINGS_DRAWER_ID)) return;

        const settings = getSettings();

        const root = document.createElement('div');
        root.id = SETTINGS_DRAWER_ID;
        root.className = 'fng-settings-drawer';

        const drawer = document.createElement('div');
        drawer.className = 'inline-drawer';

        const toggleHeader = document.createElement('div');
        toggleHeader.className = 'inline-drawer-toggle inline-drawer-header';
        const title = document.createElement('b');
        title.textContent = 'Fantasy Name Generators';
        const arrow = document.createElement('div');
        arrow.className = 'inline-drawer-icon fa-solid fa-circle-chevron-down down';
        toggleHeader.append(title, arrow);

        const content = document.createElement('div');
        content.className = 'inline-drawer-content';

        const btnRow = document.createElement('div');
        btnRow.className = 'fng-settings-row';

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'menu_button';
        openBtn.textContent = 'Open Inside SillyTavern';
        openBtn.addEventListener('click', () => openPanel());

        const popupBtn = document.createElement('button');
        popupBtn.type = 'button';
        popupBtn.className = 'menu_button';
        popupBtn.textContent = 'Open in Popup Window';
        popupBtn.addEventListener('click', () => openInPopupWindow(settings.lastUrl));

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'menu_button';
        resetBtn.textContent = 'Reset Window Size/Pos';
        resetBtn.addEventListener('click', () => {
            settings.panelBounds = structuredClone(DEFAULT_SETTINGS.panelBounds);
            saveSettings();
            const panel = document.getElementById(PANEL_ID);
            if (panel) applySavedBounds(panel);
            toastr.info('Window position and size reset.');
        });

        btnRow.append(openBtn, popupBtn, resetBtn);

        const urlLabel = document.createElement('label');
        urlLabel.className = 'fng-settings-label';
        urlLabel.setAttribute('for', 'fng-default-url-input');
        urlLabel.textContent = 'Default / Startup URL or Path';

        const urlInput = document.createElement('input');
        urlInput.id = 'fng-default-url-input';
        urlInput.type = 'text';
        urlInput.className = 'text_pole';
        urlInput.value = settings.defaultUrl;
        urlInput.addEventListener('change', () => {
            const normalized = normalizeFngUrl(urlInput.value);
            if (!normalized) {
                toastr.warning('Must be a fantasynamegenerators.com URL or path.');
                urlInput.value = settings.defaultUrl;
                return;
            }
            settings.defaultUrl = normalized;
            settings.lastUrl = normalized;
            urlInput.value = normalized;
            saveSettings();
            toastr.success('Default FNG URL saved.');
        });

        const hint = document.createElement('small');
        hint.className = 'fng-settings-hint';
        hint.textContent = 'Tip: Use /fng or /fng elf-names.php in chat, or open from the Magic Wand menu.';

        content.append(btnRow, urlLabel, urlInput, hint);
        drawer.append(toggleHeader, content);
        root.appendChild(drawer);
        container.appendChild(root);
    }

    function registerSlashCommands() {
        const ctx = getCtx();
        const {
            SlashCommandParser,
            SlashCommand,
            SlashCommandArgument,
            ARGUMENT_TYPE,
            registerSlashCommand,
        } = ctx;

        const runCommand = (_namedArgs, unnamedArgs) => {
            const arg = typeof unnamedArgs === 'string' ? unnamedArgs.trim() : '';
            if (arg) {
                openPanel(arg);
            } else {
                togglePanel();
            }
            return '';
        };

        if (SlashCommandParser && SlashCommand && SlashCommandArgument && ARGUMENT_TYPE) {
            SlashCommandParser.addCommandObject(SlashCommand.fromProps({
                name: 'fng',
                callback: runCommand,
                aliases: ['fantasyname', 'namegen'],
                helpString: 'Opens Fantasy Name Generators inside SillyTavern. Optionally pass a path like /fng elf-names.php.',
                unnamedArgumentList: [
                    SlashCommandArgument.fromProps({
                        description: 'Optional fantasynamegenerators.com URL or page path (e.g. elf-names.php)',
                        typeList: [ARGUMENT_TYPE.STRING],
                        isRequired: false,
                    }),
                ],
            }));
        } else if (typeof registerSlashCommand === 'function') {
            registerSlashCommand(
                'fng',
                (_args, value) => runCommand({}, value),
                ['fantasyname', 'namegen'],
                'Opens Fantasy Name Generators inside SillyTavern. Optionally pass a path like /fng elf-names.php.',
                true,
                true,
            );
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;

        getSettings();
        registerWandButton();
        registerSettingsDrawer();
        registerSlashCommands();
    }

    jQuery(() => {
        const { eventSource, event_types } = getCtx();
        if (eventSource && event_types?.APP_READY) {
            eventSource.on(event_types.APP_READY, init);
        } else {
            init();
        }
    });
})();
