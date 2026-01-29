document.addEventListener('DOMContentLoaded', () => {
    const pickBtn = document.getElementById('pick-btn');
    const resultSection = document.getElementById('result-section');
    const colorPreview = document.getElementById('color-preview');
    const hexValue = document.getElementById('hex-value');
    const rgbValue = document.getElementById('rgb-value');
    const historyGrid = document.getElementById('history-grid');
    const toast = document.getElementById('toast');
    const copyBtns = document.querySelectorAll('.copy-btn');

    // Load history on start
    renderHistory();

    // Check if EyeDropper is supported
    if (!window.EyeDropper) {
        pickBtn.disabled = true;
        pickBtn.innerHTML = '<span class="btn-content">EyeDropper not supported</span>';
        console.error('Your browser does not support the EyeDropper API');
    }

    pickBtn.addEventListener('click', async () => {
        // Close the popup logic isn't strictly needed for EyeDropper API in modern Chrome
        // but sometimes the popup closes automatically when focus changes.
        // Easiest is to keep popup open or re-open, but EyeDropper usually works fine.

        try {
            const eyeDropper = new EyeDropper();
            const result = await eyeDropper.open();
            const hex = result.sRGBHex;

            updateDisplay(hex);
            addToHistory(hex);

        } catch (e) {
            console.log('User canceled selection or error:', e);
        }
    });

    // Copy functionality
    copyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const textElement = document.getElementById(targetId);
            const text = textElement.textContent;

            navigator.clipboard.writeText(text).then(() => {
                showToast();
            });
        });
    });

    function updateDisplay(hex) {
        resultSection.classList.remove('hidden');
        colorPreview.style.backgroundColor = hex;
        hexValue.textContent = hex;
        rgbValue.textContent = hexToRgb(hex);
    }

    function hexToRgb(hex) {
        // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, function (m, r, g, b) {
            return r + r + g + g + b + b;
        });

        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})` : '';
    }

    function addToHistory(hex) {
        let history = JSON.parse(localStorage.getItem('colorHistory') || '[]');
        // Remove duplicate if exists to move it to front
        history = history.filter(c => c !== hex);
        // Add to front
        history.unshift(hex);
        // Keep only last 12
        if (history.length > 12) history.pop();

        localStorage.setItem('colorHistory', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        const history = JSON.parse(localStorage.getItem('colorHistory') || '[]');
        historyGrid.innerHTML = '';

        history.forEach(hex => {
            const item = document.createElement('div');
            item.classList.add('history-item');
            item.style.backgroundColor = hex;
            item.title = hex;

            item.addEventListener('click', () => {
                updateDisplay(hex);
            });

            historyGrid.appendChild(item);
        });
    }

    function showToast() {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }
});
