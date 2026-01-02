// 简单的单词词典（可以扩展）
const wordDictionary = {
    'hello': { meaning: '你好；问候', pronunciation: '/həˈloʊ/' },
    'world': { meaning: '世界；地球', pronunciation: '/wɜːrld/' },
    'beautiful': { meaning: '美丽的；美好的', pronunciation: '/ˈbjuːtɪfəl/' },
    'computer': { meaning: '计算机；电脑', pronunciation: '/kəmˈpjuːtər/' },
    'language': { meaning: '语言', pronunciation: '/ˈlæŋɡwɪdʒ/' },
    'student': { meaning: '学生', pronunciation: '/ˈstuːdənt/' },
    'teacher': { meaning: '教师；老师', pronunciation: '/ˈtiːtʃər/' },
    'book': { meaning: '书；书籍', pronunciation: '/bʊk/' },
    'study': { meaning: '学习；研究', pronunciation: '/ˈstʌdi/' },
    'learn': { meaning: '学习；学会', pronunciation: '/lɜːrn/' },
    'word': { meaning: '单词；词语', pronunciation: '/wɜːrd/' },
    'dictionary': { meaning: '词典；字典', pronunciation: '/ˈdɪkʃəneri/' },
    'example': { meaning: '例子；示例', pronunciation: '/ɪɡˈzæmpəl/' },
    'practice': { meaning: '练习；实践', pronunciation: '/ˈpræktɪs/' },
    'memory': { meaning: '记忆；记忆力', pronunciation: '/ˈmeməri/' },
};

// 存储当前测试的单词列表
let currentWords = [];
let currentWordIndex = 0;

// 自动翻译函数（使用多个备用方案）
async function translateWord(word) {
    // 方法1: 使用Google Translate免费接口
    try {
        const response = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(word)}`
        );
        if (response.ok) {
            const data = await response.json();
            if (data && data[0] && data[0][0] && data[0][0][0]) {
                return data[0][0][0];
            }
        }
    } catch (error) {
        console.log('Google翻译失败，尝试备用方案:', error);
    }
    
    // 方法2: 使用MyMemory翻译API（备用方案）
    try {
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh-CN`
        );
        if (response.ok) {
            const data = await response.json();
            if (data && data.responseData && data.responseData.translatedText) {
                return data.responseData.translatedText;
            }
        }
    } catch (error) {
        console.log('MyMemory翻译失败:', error);
    }
    
    return null;
}

// 获取音标（使用在线词典API）
async function getPronunciation(word) {
    try {
        // 使用Free Dictionary API获取音标
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
        const data = await response.json();
        if (data && data[0] && data[0].phonetics && data[0].phonetics.length > 0) {
            const phonetic = data[0].phonetics.find(p => p.text) || data[0].phonetics[0];
            return phonetic.text || '（暂无音标）';
        }
        return '（暂无音标）';
    } catch (error) {
        console.error('获取音标失败:', error);
        return '（暂无音标）';
    }
}

// 获取单词信息（支持自动翻译）
async function getWordInfo(word, useAutoTranslate = true) {
    const lowerWord = word.toLowerCase().trim();
    
    // 先检查本地词典
    if (wordDictionary[lowerWord]) {
        return wordDictionary[lowerWord];
    }
    
    // 如果启用自动翻译，尝试在线获取
    if (useAutoTranslate) {
        const [meaning, pronunciation] = await Promise.all([
            translateWord(word),
            getPronunciation(word)
        ]);
        
        return {
            meaning: meaning || '（正在获取翻译，请稍候...）',
            pronunciation: pronunciation || '（正在获取音标...）'
        };
    }
    
    // 如果词典中没有，返回默认值
    return {
        meaning: '（暂无翻译，请添加）',
        pronunciation: '（暂无音标）'
    };
}

// 使用Web Speech API朗读单词（自动播放英音和美音）
function pronounceWord(word) {
    if (!('speechSynthesis' in window)) {
        alert('您的浏览器不支持语音功能');
        return;
    }

    // 停止当前正在播放的语音
    speechSynthesis.cancel();

    // 先读美音，再读英音
    const usUtterance = new SpeechSynthesisUtterance(word);
    usUtterance.lang = 'en-US';
    usUtterance.rate = 0.8;
    
    const ukUtterance = new SpeechSynthesisUtterance(word);
    ukUtterance.lang = 'en-GB';
    ukUtterance.rate = 0.8;
    
    // 美音播放完成后播放英音
    usUtterance.onend = function() {
        setTimeout(() => {
            speechSynthesis.speak(ukUtterance);
        }, 300);
    };
    
    speechSynthesis.speak(usUtterance);
}

// 解析输入的单词
function parseWords(input) {
    return input
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map(line => {
            // 处理可能包含多个单词的行，取第一个单词
            const words = line.split(/\s+/);
            return words[0].toLowerCase();
        });
}

// 生成隐藏的单词显示（用星号）
function generateHiddenWord(word) {
    return '*'.repeat(word.length);
}

// 创建撒花效果
function createConfetti() {
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti-container';
    document.body.appendChild(confettiContainer);

    // 创建多个彩纸
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.width = (Math.random() * 10 + 5) + 'px';
        confetti.style.height = (Math.random() * 10 + 5) + 'px';
        confettiContainer.appendChild(confetti);
    }

    // 3秒后移除
    setTimeout(() => {
        confettiContainer.remove();
    }, 3000);
}

// 显示当前单词的测试卡片
async function showCurrentWord() {
    const testSection = document.getElementById('testSection');
    
    if (currentWordIndex >= currentWords.length) {
        testSection.innerHTML = `
            <div class="welcome-message">
                <span class="icon large">⭐</span>
                <h2>恭喜完成！</h2>
                <p>你已经完成了所有单词的测试</p>
                <button class="btn-primary" onclick="location.reload()" style="margin-top: 20px; max-width: 200px; margin-left: auto; margin-right: auto;">
                    重新开始
                </button>
            </div>
        `;
        return;
    }

    const word = currentWords[currentWordIndex];
    
    // 显示加载状态
    testSection.innerHTML = `
        <div class="test-card">
            <div class="test-card-header">
                <span class="word-number">第 ${currentWordIndex + 1} / ${currentWords.length} 个单词</span>
            </div>
            <div class="meaning" style="text-align: center; padding: 20px;">
                <span style="color: #999;">正在加载翻译...</span>
            </div>
        </div>
    `;
    
    // 获取单词信息（自动翻译）
    const wordInfo = await getWordInfo(word, true);
    const hiddenWord = generateHiddenWord(word);

    testSection.innerHTML = `
        <div class="test-card">
            <div class="test-card-header">
                <span class="word-number">第 ${currentWordIndex + 1} / ${currentWords.length} 个单词</span>
            </div>
            <div class="meaning">${wordInfo.meaning}</div>
            <div class="pronunciation">
                <span class="pronunciation-text">音标：${wordInfo.pronunciation}</span>
                <button class="pronounce-btn" onclick="pronounceWord('${word}')">
                    🔊 朗读（英音+美音）
                </button>
            </div>
            <div class="answer-input-section">
                <input 
                    type="text" 
                    class="answer-input" 
                    id="answerInput" 
                    placeholder="请输入英文单词..."
                    autocomplete="off"
                    autofocus
                />
                <button class="submit-btn" id="submitBtn">
                    <span class="icon">⭐</span>
                    提交答案
                </button>
                <div id="resultMessage"></div>
            </div>
        </div>
    `;

    // 添加提交功能
    const answerInput = document.getElementById('answerInput');
    const submitBtn = document.getElementById('submitBtn');
    const resultMessage = document.getElementById('resultMessage');
    
    // 确保光标自动定位到输入框
    if (answerInput) {
        // 清空输入框内容（如果有残留）
        answerInput.value = '';
        // 立即设置焦点
        answerInput.focus();
        // 延迟再次设置焦点，确保在语音播放时也能保持焦点
        setTimeout(() => {
            answerInput.focus();
        }, 100);
    }

    // 自动播放英音和美音
    setTimeout(() => {
        pronounceWord(word);
        // 播放后再次确保焦点在输入框
        if (answerInput) {
            answerInput.focus();
        }
    }, 300);

    function checkAnswer() {
        const userAnswer = answerInput.value.trim().toLowerCase();
        const correctAnswer = word.toLowerCase();

        if (userAnswer === '') {
            return;
        }

        // 禁用输入和按钮
        answerInput.disabled = true;
        submitBtn.disabled = true;

        if (userAnswer === correctAnswer) {
            // 正确答案
            answerInput.classList.add('correct');
            resultMessage.innerHTML = `
                <div class="result-message correct">
                    <span class="icon">🎉</span> 太棒了！答对了！
                </div>
            `;
            
            // 撒花效果
            createConfetti();
            
            // 2秒后进入下一个单词
            setTimeout(() => {
                currentWordIndex++;
                showCurrentWord();
            }, 2000);
        } else {
            // 错误答案
            answerInput.classList.add('wrong');
            resultMessage.innerHTML = `
                <div class="result-message wrong">
                    <span class="icon">❌</span> 答错了，正确答案是：<span class="correct-answer">${word}</span>
                </div>
            `;
            
            // 3秒后进入下一个单词
            setTimeout(() => {
                currentWordIndex++;
                showCurrentWord();
            }, 3000);
        }
    }

    submitBtn.addEventListener('click', checkAnswer);
    answerInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
}

// 显示单词列表（隐藏状态）
function displayWordList(words) {
    const wordList = document.getElementById('wordList');
    wordList.innerHTML = '';

    if (words.length === 0) {
        wordList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">暂无单词</p>';
        return;
    }

    words.forEach((word, index) => {
        const item = document.createElement('div');
        item.className = 'word-item';
        item.textContent = `${index + 1}. ${generateHiddenWord(word)}`;
        wordList.appendChild(item);
    });
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    const generateBtn = document.getElementById('generateBtn');
    const wordInput = document.getElementById('wordInput');

    generateBtn.addEventListener('click', function() {
        const input = wordInput.value;
        const words = parseWords(input);
        
        if (words.length === 0) {
            alert('请输入至少一个单词！');
            return;
        }

        // 保存单词列表
        currentWords = words;
        currentWordIndex = 0;

        // 清空输入框
        wordInput.value = '';
        
        // 显示隐藏的单词列表
        displayWordList(words);
        
        // 显示第一个测试卡片
        showCurrentWord();
    });

    // 支持回车键快速生成（Ctrl+Enter）
    wordInput.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            generateBtn.click();
        }
    });
});
