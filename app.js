// Supabase 配置 - 用户需要自己配置这些值
const SUPABASE_URL = ''; // 用户需要填入 Project URL
const SUPABASE_ANON_KEY = ''; // 用户需要填入 Publishable key

// 初始化 Supabase 客户端
let supabase = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// DOM 元素
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const saveConfigBtn = document.getElementById('saveConfigBtn');
const apiUrlInput = document.getElementById('apiUrl');
const apiKeyInput = document.getElementById('apiKey');
const modelNameInput = document.getElementById('modelName');
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

// 配置状态
let apiConfig = {
    apiUrl: '',
    apiKey: '',
    modelName: ''
};

// 对话历史
let conversationHistory = [];

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 检查是否已配置 Supabase
    if (!supabase) {
        console.warn('Supabase 未配置，请设置 SUPABASE_URL 和 SUPABASE_ANON_KEY');
        // 即使没有 Supabase，也允许使用本地存储
    }

    // 加载配置
    await loadConfig();

    // 如果配置已存在，隐藏设置面板的显示逻辑
    if (apiConfig.apiUrl && apiConfig.apiKey && apiConfig.modelName) {
        // 配置已存在，不显示设置面板
        console.log('配置已加载');
    } else {
        // 首次使用，显示设置面板
        showSettings();
    }

    // 绑定事件
    settingsBtn.addEventListener('click', showSettings);
    closeSettingsBtn.addEventListener('click', hideSettings);
    saveConfigBtn.addEventListener('click', saveConfig);
    sendBtn.addEventListener('click', sendMessage);
    
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    userInput.addEventListener('input', autoResize);

    // 点击设置面板外部关闭
    settingsPanel.addEventListener('click', (e) => {
        if (e.target === settingsPanel) {
            hideSettings();
        }
    });

    // 聚焦输入框
    userInput.focus();
});

// 显示设置面板
function showSettings() {
    settingsPanel.classList.add('active');
    // 如果已有配置，填充表单（但用户不应该看到，因为配置已保存）
    if (apiConfig.apiUrl) {
        apiUrlInput.value = apiConfig.apiUrl;
    }
    if (apiConfig.apiKey) {
        apiKeyInput.value = apiConfig.apiKey;
    }
    if (apiConfig.modelName) {
        modelNameInput.value = apiConfig.modelName;
    }
}

// 隐藏设置面板
function hideSettings() {
    settingsPanel.classList.remove('active');
}

// 加载配置
async function loadConfig() {
    try {
        if (supabase) {
            // 从 Supabase 加载配置
            const { data, error } = await supabase
                .from('api_configs')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116 表示没有找到记录
                console.error('加载配置失败:', error);
                // 如果数据库查询失败，尝试从本地存储加载
                loadFromLocalStorage();
            } else if (data) {
                apiConfig = {
                    apiUrl: data.api_url || '',
                    apiKey: data.api_key || '',
                    modelName: data.model_name || ''
                };
                console.log('从数据库加载配置成功');
            } else {
                // 没有数据库记录，尝试从本地存储加载
                loadFromLocalStorage();
            }
        } else {
            // 没有 Supabase，从本地存储加载
            loadFromLocalStorage();
        }
    } catch (error) {
        console.error('加载配置时出错:', error);
        loadFromLocalStorage();
    }
}

// 从本地存储加载配置
function loadFromLocalStorage() {
    const saved = localStorage.getItem('api_config');
    if (saved) {
        try {
            apiConfig = JSON.parse(saved);
            console.log('从本地存储加载配置');
        } catch (e) {
            console.error('解析本地配置失败:', e);
        }
    }
}

// 保存配置
async function saveConfig() {
    const apiUrl = apiUrlInput.value.trim();
    const apiKey = apiKeyInput.value.trim();
    const modelName = modelNameInput.value.trim();

    if (!apiUrl || !apiKey || !modelName) {
        alert('请填写所有配置项');
        return;
    }

    apiConfig = {
        apiUrl,
        apiKey,
        modelName
    };

    // 保存到数据库
    try {
        if (supabase) {
            // 先检查是否已有配置
            const { data: existing } = await supabase
                .from('api_configs')
                .select('id')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (existing) {
                // 更新现有配置
                const { error } = await supabase
                    .from('api_configs')
                    .update({
                        api_url: apiUrl,
                        api_key: apiKey,
                        model_name: modelName,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', existing.id);

                if (error) throw error;
                console.log('配置已更新到数据库');
            } else {
                // 创建新配置
                const { error } = await supabase
                    .from('api_configs')
                    .insert({
                        api_url: apiUrl,
                        api_key: apiKey,
                        model_name: modelName
                    });

                if (error) throw error;
                console.log('配置已保存到数据库');
            }
        } else {
            // 没有 Supabase，保存到本地存储
            localStorage.setItem('api_config', JSON.stringify(apiConfig));
            console.log('配置已保存到本地存储');
        }

        // 清空输入框
        apiUrlInput.value = '';
        apiKeyInput.value = '';
        modelNameInput.value = '';

        // 隐藏设置面板
        hideSettings();

        // 显示成功消息
        addMessage('assistant', '✅ 配置已保存！现在可以开始对话了。', false);
    } catch (error) {
        console.error('保存配置失败:', error);
        alert('保存配置失败: ' + error.message);
    }
}

// 自动调整输入框高度
function autoResize() {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 150) + 'px';
}

// 发送消息
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // 检查配置
    if (!apiConfig.apiUrl || !apiConfig.apiKey || !apiConfig.modelName) {
        alert('请先配置 API 信息');
        showSettings();
        return;
    }

    // 添加用户消息
    addMessage('user', message);
    userInput.value = '';
    userInput.style.height = 'auto';
    userInput.focus();

    // 添加到对话历史
    conversationHistory.push({
        role: 'user',
        content: message
    });

    // 显示加载状态
    const loadingId = addMessage('assistant', '<div class="loading-dots"><span></span><span></span><span></span></div>', false, true);
    sendBtn.disabled = true;

    try {
        // 调用 API
        const response = await fetch(apiConfig.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiConfig.apiKey}`
            },
            body: JSON.stringify({
                model: apiConfig.modelName,
                messages: conversationHistory,
                stream: false
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`);
        }

        const data = await response.json();
        const assistantMessage = data.choices?.[0]?.message?.content || data.content || '无响应内容';

        // 移除加载消息
        removeMessage(loadingId);

        // 添加助手回复
        addMessage('assistant', assistantMessage);

        // 添加到对话历史
        conversationHistory.push({
            role: 'assistant',
            content: assistantMessage
        });

        // 保存对话历史到数据库（可选）
        await saveConversation(message, assistantMessage);

    } catch (error) {
        console.error('发送消息失败:', error);
        removeMessage(loadingId);
        addMessage('assistant', `❌ 错误: ${error.message}`, true);
    } finally {
        sendBtn.disabled = false;
    }
}

// 添加消息到界面
function addMessage(role, content, isError = false, isHtml = false) {
    // 移除欢迎消息
    const welcomeMessage = chatContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }

    const messageId = 'msg-' + Date.now() + '-' + Math.random();
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}${isError ? ' error' : ''}`;
    messageDiv.id = messageId;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    if (isHtml) {
        messageContent.innerHTML = content;
    } else {
        messageContent.textContent = content;
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    chatContainer.appendChild(messageDiv);

    // 滚动到底部
    chatContainer.scrollTop = chatContainer.scrollHeight;

    return messageId;
}

// 移除消息
function removeMessage(messageId) {
    const message = document.getElementById(messageId);
    if (message) {
        message.remove();
    }
}

// 保存对话到数据库（可选功能）
async function saveConversation(userMessage, assistantMessage) {
    if (!supabase) return;

    try {
        await supabase
            .from('conversations')
            .insert({
                user_message: userMessage,
                assistant_message: assistantMessage,
                created_at: new Date().toISOString()
            });
    } catch (error) {
        console.error('保存对话失败:', error);
        // 不阻止主流程，静默失败
    }
}

