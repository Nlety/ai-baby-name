const DOM = {};
function initDOM() { DOM.gender = document.getElementById('gender'); DOM.surname = document.getElementById('surname'); DOM.style = document.getElementById('style'); DOM.wish = document.getElementById('wish'); DOM.btnGenerate = document.getElementById('btn-generate'); DOM.namesContainer = document.getElementById('names-container'); DOM.placeholder = document.getElementById('placeholder'); DOM.settingsModal = document.getElementById('settings-modal'); DOM.toast = document.getElementById('toast'); }

function initEvents() {
    DOM.btnGenerate.addEventListener('click', generate);
    document.getElementById('btn-settings').addEventListener('click', () => { DOM.settingsModal.classList.add('show'); loadSettings(); });
    document.getElementById('btn-close-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-cancel-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
}

async function generate() {
    DOM.placeholder?.remove();
    DOM.namesContainer.innerHTML = '<div class="w-full text-center py-16 text-rose-300 animate-pulse">✨ 正在为宝宝取名...</div>';

    const options = { gender: DOM.gender.value, surname: DOM.surname.value.trim(), style: DOM.style.value, wish: DOM.wish.value.trim() };

    await AIService.generateNames(options,
        (names) => { renderNames(names); showToast('success', '生成完成', `共${names.length}个名字`); },
        (e) => { DOM.namesContainer.innerHTML = `<div class="w-full text-center py-16 text-red-400">生成失败: ${e.message}</div>`; }
    );
}

function renderNames(names) {
    DOM.namesContainer.innerHTML = names.map(n => `
        <div class="name-card">
            <div class="name-text">${n.name}</div>
            <div class="name-meaning">${n.meaning}</div>
            <div class="name-analysis">📊 ${n.analysis || ''}</div>
        </div>
    `).join('');
}

function loadSettings() { const c = AIService.getModelConfig() || {}; document.getElementById('api-url').value = c.apiUrl || ''; document.getElementById('api-key').value = c.apiKey || ''; document.getElementById('model-name').value = c.modelName || ''; }
function saveSettings() { const c = { apiUrl: document.getElementById('api-url').value.trim(), apiKey: document.getElementById('api-key').value.trim(), modelName: document.getElementById('model-name').value.trim() || 'GLM-4-Flash' }; if (!c.apiUrl || !c.apiKey) { showToast('warning', '请填写完整', ''); return; } AIService.saveModelConfig(c); DOM.settingsModal.classList.remove('show'); showToast('success', '配置已保存', ''); }
function showToast(type, title, message) { const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }; const colors = { success: 'bg-green-500', error: 'bg-red-500', warning: 'bg-yellow-500', info: 'bg-pink-500' }; document.getElementById('toast-icon').className = `w-8 h-8 rounded-full flex items-center justify-center ${colors[type]}`; document.getElementById('toast-icon').textContent = icons[type]; document.getElementById('toast-title').textContent = title; document.getElementById('toast-message').textContent = message; DOM.toast.classList.remove('hidden'); setTimeout(() => DOM.toast.classList.add('hidden'), 3000); }

async function init() { initDOM(); initEvents(); await AIService.initConfig(); }
document.addEventListener('DOMContentLoaded', init);
