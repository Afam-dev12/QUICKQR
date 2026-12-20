const contentType = document.getElementById("contentType");
const qrContent = document.getElementById("qrContent");

const foregroundColor = document.getElementById("foregroundColor");
const backgroundColor = document.getElementById("backgroundColor");

const foregroundValue = document.getElementById("foregroundValue");
const backgroundValue = document.getElementById("backgroundValue");

const qrSize = document.getElementById("qrSize");

const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyBtn = document.getElementById("copyBtn");

const qrCode = document.getElementById("qrCode");
const qrPlaceholder = document.getElementById("qrPlaceholder");

const previewStatus = document.getElementById("previewStatus");
const errorMessage = document.getElementById("errorMessage");

const charCount = document.getElementById("charCount");
const inputHint = document.getElementById("inputHint");

let generatedContent = "";
let qrInstance = null;

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

function clearError() {
    errorMessage.textContent = "";
    errorMessage.style.display = "none";
}

function updateCharCount() {
    charCount.textContent = `${qrContent.value.length} / 2000`;
}

function updateInputHint() {
    if (contentType.value === "url") {
        qrContent.placeholder = "https://example.com";
        inputHint.textContent = "Enter the website address you want to share.";
    } else {
        qrContent.placeholder = "Enter your text here...";
        inputHint.textContent = "Enter the text you want to turn into QR code.";
    }

    clearError();
}

function getContent() {
    const content = qrContent.value.trim();

    if (!content) {
        showError("Please enter a link or text first.");
        return null;
    }

    if (contentType.value === "url") {
        let url = content;

        if (!/^https?:\/\//i.test(url)) {
            url = `https://${url}`;
        }

        try {
            const parsedUrl = new URL(url);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Invalid protocol");
            }

            return parsedUrl.href;
        } catch {
            showError("Please enter a valid website address.");
            return null;
        }
    }

    return content;
}

function generateQRCode() {
    clearError();

    const content = getContent();

    if (!content) {
        return;
    }

    if (typeof QRCode === "undefined") {
        showError("QR code library could not load. Please check your internet connection and refresh the page.");
        return;

    }

    const size = Number(qrSize.value);

    generatedContent = content;

    qrCode.innerHTML = "";

    try {
        qrInstance = new QRCode(qrCode, {
            text: generatedContent,
            width: size,
            height: size,
            colorDark: foregroundColor.value,
            colorLight: backgroundColor.value,
            correctLevel: QRCode.CorrectLevel.H
        });

        qrPlaceholder.style.display = "none";
        qrCode.style.display = "block";

        previewStatus.textContent = "QR code generated";

        downloadBtn.disabled = false;
        copyBtn.disabled = false;

    } catch (error) {
        showError("Something went wrong while generating your QR code.");
        console.error("QR generation error:", error);
    }
}

function downloadQRCode() {
    if (!generatedContent || !qrInstance) {
        showError("Generate a QR code before downloading.");
        return;
    }

    const canvas = qrCode.querySelector("canvas");
    const image = qrCode.querySelector("img");

    let imageURL = "";

    if (canvas) {
        imageURL = canvas.toDataURL("image/png");
    } else if (image && image.src) {
        imageURL = image.src;
    }

    if (!imageURL) {
        showError("Could not prepare your QR code for download.");
        return;
    }  

    const downloadLink = document.createElement("a");

    downloadLink.href = imageURL;
    downloadLink.download = "quickqr-code.png";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
}

async function copyContent() {
    if (!generatedContent) {
        showError("Generate a QR code before copying content.");
        return;
    }

    try {
        await navigator.clipboard.writeText(generatedContent);

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy content";
        }, 2000);

    } catch (error){
        showError("Could not copy content. Please try again.");
        console.error("Copy error:", error);
    }
}

function updateColourValues() {
    foregroundValue.textContent = foregroundColor.value.toUpperCase();
    backgroundValue.textContent = backgroundColor.value.toUpperCase();
}

generateBtn.addEventListener("click", generateQRCode);

downloadBtn.addEventListener("click",downloadQRCode );

copyBtn.addEventListener("click", copyContent);

qrContent.addEventListener("input", updateCharCount);

contentType.addEventListener("change", updateInputHint);

foregroundColor.addEventListener("input", updateColourValues);

backgroundColor.addEventListener("input", updateColourValues);

updateCharCount();
updateInputHint();
updateColourValues();