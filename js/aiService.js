const CONFIG_KEY = 'ai_babyname_config';
const REMOTE_CONFIG_URL = 'https://ai-pages.dc616fa1.er.aliyun-esa.net/api/storage?key=config';
const DECRYPT_KEY = 'shfn73fnein348un';
function decryptConfig(e) { try { const d = CryptoJS.RC4.decrypt(e, DECRYPT_KEY).toString(CryptoJS.enc.Utf8); if (!d) return null; const c = JSON.parse(d); c.modelName = 'GLM-4-Flash'; return c; } catch (e) { return null; } }
async function fetchRemoteConfig() { try { const r = await fetch(REMOTE_CONFIG_URL); if (!r.ok) return null; const d = await r.json(); if (d && d.value) { const c = decryptConfig(d.value); if (c && c.apiUrl && c.apiKey) { localStorage.setItem(CONFIG_KEY + '_remote', JSON.stringify(c)); return c; } } return null; } catch (e) { return null; } }
function getModelConfig() { try { const u = localStorage.getItem(CONFIG_KEY); if (u) { const p = JSON.parse(u); if (p && p.apiUrl && p.apiKey && p.modelName) return p; } const r = localStorage.getItem(CONFIG_KEY + '_remote'); if (r) return JSON.parse(r); return null; } catch (e) { return null; } }
function saveModelConfig(c) { localStorage.setItem(CONFIG_KEY, JSON.stringify(c)); }
async function initConfig() { const c = getModelConfig(); if (c) return c; return await fetchRemoteConfig(); }

async function generateNames(options, onComplete, onError) {
    let config = getModelConfig(); if (!config || !config.apiUrl || !config.apiKey) config = await fetchRemoteConfig();
    if (!config) { onError(new Error('请先配置模型')); return; }
    const genderMap = { boy: '男孩', girl: '女孩' };
    const styleMap = { classic: '古典诗意', modern: '时尚现代', nature: '自然清新', literary: '文学典雅' };
    const prompt = `为${genderMap[options.gender]}起名，姓氏"${options.surname || '未指定'}"，风格"${styleMap[options.style]}"${options.wish ? `，期望寓意"${options.wish}"` : ''}。

请生成5个名字，严格按以下JSON格式输出（直接输出JSON，不要其他内容）：
[
  {"name": "完整名字", "meaning": "名字寓意解释", "analysis": "五行/笔画简析"},
  ...
]`;

    try {
        const response = await fetch(`${config.apiUrl}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` }, body: JSON.stringify({ model: config.modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.9 }) });
        if (!response.ok) throw new Error(`请求失败: ${response.status}`);
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '';
        const match = content.match(/\[[\s\S]*\]/);
        if (match) onComplete(JSON.parse(match[0]));
        else throw new Error('解析失败');
    } catch (error) { onError(error); }
}
window.AIService = { getModelConfig, saveModelConfig, initConfig, generateNames };
