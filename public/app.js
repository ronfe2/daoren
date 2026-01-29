// DOM元素
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const analyzeBtn = document.getElementById('analyzeBtn');
const uploadSection = document.getElementById('uploadSection');
const loading = document.getElementById('loading');
const resultSection = document.getElementById('resultSection');
const resultMain = document.getElementById('resultMain');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const shareBtn = document.getElementById('shareBtn');

let selectedFile = null;
let currentResult = null;

// 上传区域点击
uploadArea.addEventListener('click', () => {
  fileInput.click();
});

// 拖拽上传
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFileSelect(files[0]);
  }
});

// 文件选择
fileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFileSelect(e.target.files[0]);
  }
});

// 处理文件选择
function handleFileSelect(file) {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    showError('只支持JPG、PNG格式的图片');
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showError('图片大小不能超过10MB');
    return;
  }

  selectedFile = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.src = e.target.result;
    previewSection.style.display = 'block';
    hideError();
  };
  reader.readAsDataURL(file);
}

// 分析按钮
analyzeBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  try {
    uploadSection.style.display = 'none';
    loading.style.display = 'block';
    resultSection.style.display = 'none';

    const formData = new FormData();
    formData.append('image', selectedFile);

    const response = await fetch('/api/analyze', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '分析失败');
    }

    const result = await response.json();
    currentResult = result;

    displayResult(result);

  } catch (error) {
    console.error('分析出错:', error);
    loading.style.display = 'none';
    uploadSection.style.display = 'block';
    showError(error.message || '道人走火入魔，请稍后再试');
  }
});

// 显示结果
function displayResult(result) {
  loading.style.display = 'none';
  resultSection.style.display = 'block';

  // 评分转吉凶
  const fortuneMap = {
    '-1': '凶',
    '0': '平',
    '1': '吉',
    '5': '大吉'
  };
  const fortuneLevel = fortuneMap[result.rating.score.toString()] || '平';
  document.getElementById('fortuneLevel').textContent = fortuneLevel;

  // 断言标题
  document.getElementById('judgementTitle').textContent = result.judgement.title || result.judgement.content;

  // 用户原图
  document.getElementById('userImage').src = previewImage.src;

  // 解析内容
  document.getElementById('explanationContent').textContent = result.explanation.content;

  // 灵签
  document.getElementById('lingqianContent').textContent = result.proverb.content;

  // 大吉特效
  resultMain.classList.remove('fortune-exceptional');
  if (result.rating.score === 5) {
    resultMain.classList.add('fortune-exceptional');
  }
}

// 重试按钮
retryBtn.addEventListener('click', () => {
  selectedFile = null;
  currentResult = null;
  fileInput.value = '';
  previewSection.style.display = 'none';
  resultSection.style.display = 'none';
  uploadSection.style.display = 'block';
  hideError();
});

// 分享按钮
shareBtn.addEventListener('click', async () => {
  if (!currentResult) return;

  const fortuneMap = {
    '-1': '凶',
    '0': '平',
    '1': '吉',
    '5': '大吉'
  };
  const fortune = fortuneMap[currentResult.rating.score.toString()] || '平';

  const shareText = `【K线道人点评】

${fortune}

${currentResult.judgement.title || currentResult.judgement.content}

${currentResult.explanation.content}

灵签：${currentResult.proverb.content}

---
来自 K线道人 · 修仙三十载 一眼辨吉凶
${window.location.origin}`;

  // 优先使用原生分享（移动端）
  if (navigator.share && navigator.canShare) {
    try {
      await navigator.share({
        title: 'K线道人点评',
        text: shareText
      });
      // 分享成功，不做提示
      return;
    } catch (error) {
      // 用户取消分享，不做提示
      if (error.name === 'AbortError') {
        return;
      }
      // 其他错误才fallback到复制
      console.log('分享失败，使用复制:', error);
    }
  }

  // 降级方案：复制到剪贴板
  copyToClipboard(shareText);
});

// 复制到剪贴板
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('已复制到剪贴板');
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.top = '0';
  textarea.style.left = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showToast('已复制到剪贴板');
    } else {
      showToast('复制失败，请手动复制');
    }
  } catch (err) {
    showToast('复制失败，请手动复制');
  }

  document.body.removeChild(textarea);
}

// Toast提示
function showToast(message) {
  // 移除已存在的toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(212, 175, 55, 0.95);
    color: #1a1a2e;
    padding: 16px 24px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 1px;
    z-index: 10000;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    animation: toastFadeIn 0.3s ease;
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastFadeOut 0.3s ease';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 2000);
}

// 显示错误
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = 'block';
}

// 隐藏错误
function hideError() {
  errorMessage.style.display = 'none';
}
