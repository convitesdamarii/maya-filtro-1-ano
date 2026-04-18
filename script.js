const video = document.getElementById('camera');
const overlay = document.querySelector('.overlay'); // Pega a imagem da moldura

let currentFacingMode = "user";
let currentStream = null;

async function startCamera() {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: currentFacingMode,
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      }
    });

    video.srcObject = stream;
    currentStream = stream;

  } catch (error) {
    alert("Erro ao acessar câmera. Verifique as permissões do navegador.");
    console.log(error);
  }
}

function switchCamera() {
  currentFacingMode = currentFacingMode === "user" ? "environment" : "user";
  
  // Ajuste visual: Remove o espelhamento se usar a câmera traseira
  if (currentFacingMode === "environment") {
    video.style.transform = "scaleX(1)";
  } else {
    video.style.transform = "scaleX(-1)";
  }
  
  startCamera();
}

function takePhoto() {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');

  // 1. Lógica para a foto não sair invertida se for a frontal
  if (currentFacingMode === "user") {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }

  // 2. Desenha o que está passando no vídeo
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // 3. Volta o canvas ao normal para desenhar a moldura por cima
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height);

  // 4. Salva a foto
  const link = document.createElement('a');
  link.download = `filtro_${Date.now()}.png`; // Nome único para cada foto
  link.href = canvas.toDataURL('image/png');
  link.click();
}

startCamera();