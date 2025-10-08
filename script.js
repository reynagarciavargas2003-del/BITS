const fileInput = document.getElementById('fileInput');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const magnifier = document.getElementById('magnifier');

const brightnessSlider = document.getElementById('brightness');
const brightnessValue = document.getElementById('brightnessValue');

let originalImage = null;

// 📂 Cargar imagen
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 800;
      const maxHeight = 600;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width *= scale;
        height *= scale;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      originalImage = ctx.getImageData(0, 0, width, height);

      // Configurar lupa
      magnifier.style.backgroundImage = `url(${event.target.result})`;
      magnifier.style.backgroundSize = `${width * 2}px ${height * 2}px`;
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// ========================
// 🎨 Filtros
// ========================
document.getElementById('grayscale').onclick = () => applyFilter(grayscale);
document.getElementById('invert').onclick = () => applyFilter(invert);
document.getElementById('distort').onclick = () => applyFilter(distort);
document.getElementById('reset').onclick = resetImage;

brightnessSlider.oninput = () => {
  brightnessValue.textContent = brightnessSlider.value;
  if (originalImage)
    applyFilter((data) => adjustBrightness(data, parseInt(brightnessSlider.value)));
};

// 💾 Descargar imagen
document.getElementById('download').onclick = () => {
  const link = document.createElement('a');
  link.download = 'imagen_editada.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
};

// ✅ Aplicar cambios
document.getElementById('apply').onclick = () => {
  originalImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
  showNotification("✅ Cambios aplicados");
};

// ========================
// 🔧 Filtros
// ========================
function applyFilter(filterFunc) {
  if (!originalImage) return alert("Carga una imagen primero");
  const dataCopy = new ImageData(
    new Uint8ClampedArray(originalImage.data),
    originalImage.width,
    originalImage.height
  );
  filterFunc(dataCopy.data);
  ctx.putImageData(dataCopy, 0, 0);
}

function resetImage() {
  if (!originalImage) return;
  ctx.putImageData(originalImage, 0, 0);
  brightnessSlider.value = 0;
  brightnessValue.textContent = "0";
  showNotification("🔄 Imagen restablecida");
}

// 🎨 Funciones de filtros
function grayscale(data) {
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    data[i] = data[i + 1] = data[i + 2] = avg;
  }
}

function invert(data) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255 - data[i];
    data[i + 1] = 255 - data[i + 1];
    data[i + 2] = 255 - data[i + 2];
  }
}

function adjustBrightness(data, value) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(data[i] + value);
    data[i + 1] = clamp(data[i + 1] + value);
    data[i + 2] = clamp(data[i + 2] + value);
  }
}

function distort(data) {
  const intensity = 5;
  const width = canvas.width * 4;
  for (let y = 0; y < canvas.height; y++) {
    const offset = ((Math.random() - 0.5) * intensity) | 0;
    for (let x = 0; x < width; x += 4) {
      const src = y * width + x;
      const dest = y * width + ((x + offset * 4) % width);
      if (dest >= 0 && dest < data.length - 4) {
        for (let i = 0; i < 3; i++) {
          [data[src + i], data[dest + i]] = [data[dest + i], data[src + i]];
        }
      }
    }
  }
}

// ========================
// 🔍 Lupa
// ========================
canvas.addEventListener('mousemove', (e) => {
  if (!originalImage) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  magnifier.style.display = 'block';
  magnifier.style.left = `${e.clientX - 75}px`;
  magnifier.style.top = `${e.clientY - 75}px`;
  magnifier.style.backgroundPosition = `-${x * 2 - 75}px -${y * 2 - 75}px`;
});

canvas.addEventListener('mouseleave', () => {
  magnifier.style.display = 'none';
});

// ========================
// 🔧 Utilidades
// ========================
function clamp(v) {
  return Math.max(0, Math.min(255, v));
}

function showNotification(msg) {
  const note = document.createElement('div');
  note.textContent = msg;
  note.style.position = 'fixed';
  note.style.bottom = '20px';
  note.style.right = '20px';
  note.style.background = 'rgba(0,0,0,0.75)';
  note.style.color = '#fff';
  note.style.padding = '10px 15px';
  note.style.borderRadius = '8px';
  note.style.fontSize = '0.9rem';
  note.style.zIndex = '9999';
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 2000);
}
