import { GENRE_GROUPS, findGenre, generateSingleName } from './generators.js';

const MODULE_NAME = 'fantasy_name_generator';

const defaultSettings = Object.freeze({
    lastGenre: 'elf',
    lastGender: 'random',
    lastResult: '',
});

let isInitialized = false;

function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    if (!extensionSettings[MODULE_NAME]) {
        extensionSettings[MODULE_NAME] = structuredClone(defaultSettings);
    }
    for (const key of Object.keys(defaultSettings)) {
        if (!Object.hasOwn(extensionSettings[MODULE_NAME], key)) {
            extensionSettings[MODULE_NAME][key] = defaultSettings[key];
        }
    }
    return extensionSettings[MODULE_NAME];
}

async function copyToClipboard(text) {
    if (!text) return;
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            const temp = document.createElement('textarea');
            temp.value = text;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
        }
        toastr.success(`Copied "${text}"`);
    } catch {
        toastr.error('Failed to copy name.');
    }
}

function insertIntoChatBox(text) {
    if (!text) return;
    const textarea = document.getElementById('send_textarea');
    if (!(textarea instanceof HTMLTextAreaElement)) {
        toastr.warning('Chat input box not found.');
        return;
    }

    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);
    const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
    const insertText = (needsLeadingSpace ? ' ' : '') + text;

    textarea.value = before + insertText + after;
    const cursorPos = start + insertText.length;
    textarea.setSelectionRange(cursorPos, cursorPos);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.focus();
}

function buildWidgetHtml() {
    const optgroups = GENRE_GROUPS.map((group) => {
        const options = Object.entries(group.items)
            .map(([id, item]) => `<option value="${id}">${item.label}</option>`)
            .join('');
        return `<optgroup label="${group.group}">${options}</optgroup>`;
    }).join('');

    return `
        <div id="fng_wand_container">
            <div class="fng_header">
                <i class="fa-solid fa-dice-d20"></i>
                <span>Name Generator</span>
            </div>
            <div class="fng_controls">
                <select id="fng_genre_select" class="text_pole" title="Name Genre">
                    ${optgroups}
                </select>
                <select id="fng_gender_select" class="text_pole" title="Gender">
                    <option value="random">Any</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                </select>
            </div>
            <div class="fng_actions">
                <button id="fng_generate_btn" type="button" class="menu_button" title="Generate a single name">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Generate
                </button>
                <div id="fng_result_box" title="Generated name">—</div>
                <button id="fng_copy_btn" type="button" class="menu_button fng_icon_btn" title="Copy name">
                    <i class="fa-regular fa-copy"></i>
                </button>
                <button id="fng_insert_btn" type="button" class="menu_button fng_icon_btn" title="Insert into chat box">
                    <i class="fa-solid fa-arrow-turn-down fa-rotate-90"></i>
                </button>
            </div>
        </div>
    `;
}

function syncGenderAvailability(genreSelect, genderSelect) {
    const genre = findGenre(genreSelect.value);
    const isGendered = genre ? genre.gendered : true;
    genderSelect.disabled = !isGendered;
}

function mountWidget() {
    if (isInitialized || document.getElementById('fng_wand_container')) return;

    const menu = document.getElementById('extensionsMenu');
    if (!menu) return;

    isInitialized = true;
    const settings = getSettings();
    const { saveSettingsDebounced } = SillyTavern.getContext();

    menu.insertAdjacentHTML('beforeend', buildWidgetHtml());

    const container = document.getElementById('fng_wand_container');
    const genreSelect = document.getElementById('fng_genre_select');
    const genderSelect = document.getElementById('fng_gender_select');
    const generateBtn = document.getElementById('fng_generate_btn');
    const resultBox = document.getElementById('fng_result_box');
    const copyBtn = document.getElementById('fng_copy_btn');
    const insertBtn = document.getElementById('fng_insert_btn');

    // Keep the wand menu open when interacting with dropdowns/buttons inside our widget
    for (const evt of ['click', 'mousedown', 'touchend']) {
        container.addEventListener(evt, (e) => e.stopPropagation());
    }

    if (findGenre(settings.lastGenre)) {
        genreSelect.value = settings.lastGenre;
    }
    genderSelect.value = settings.lastGender || 'random';
    if (settings.lastResult) {
        resultBox.textContent = settings.lastResult;
    }
    syncGenderAvailability(genreSelect, genderSelect);

    const runGenerate = () => {
        const name = generateSingleName(genreSelect.value, genderSelect.value);
        resultBox.textContent = name;
        resultBox.title = name;
        settings.lastResult = name;
        saveSettingsDebounced();
    };

    genreSelect.addEventListener('change', () => {
        settings.lastGenre = genreSelect.value;
        syncGenderAvailability(genreSelect, genderSelect);
        saveSettingsDebounced();
    });

    genderSelect.addEventListener('change', () => {
        settings.lastGender = genderSelect.value;
        saveSettingsDebounced();
    });

    generateBtn.addEventListener('click', runGenerate);
    copyBtn.addEventListener('click', () => {
        const text = resultBox.textContent;
        if (text && text !== '—') copyToClipboard(text);
    });
    insertBtn.addEventListener('click', () => {
        const text = resultBox.textContent;
        if (text && text !== '—') insertIntoChatBox(text);
    });
}

jQuery(() => {
    const { eventSource, event_types } = SillyTavern.getContext();
    if (eventSource && event_types?.APP_READY) {
        eventSource.on(event_types.APP_READY, mountWidget);
    }
    mountWidget();
});
