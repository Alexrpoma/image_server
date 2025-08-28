const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3001;

// Configurar CORS y body parser
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.raw({ type: 'application/octet-stream', limit: '50mb' }));

// Ruta de tu carpeta de imágenes - EXACTAMENTE donde tienes npx serve
const imagesDir = 'D:\\Workspace\\Software_engineering\\VivaSoft\\AI\\n8n\\images';

// Crear carpeta si no existe
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
  console.log(`Carpeta creada: ${imagesDir}`);
}

// Endpoint para guardar imágenes desde n8n Docker
app.post('/save-image', (req, res) => {
  try {
    const { fileName, imageData } = req.body;
    
    if (!fileName || !imageData) {
      return res.status(400).json({ error: 'fileName y imageData son requeridos' });
    }
    
    // Convertir datos de imagen a buffer
    let buffer;
    if (Array.isArray(imageData)) {
      // Si viene como array de bytes
      buffer = Buffer.from(imageData);
    } else if (typeof imageData === 'string') {
      // Si viene como base64
      buffer = Buffer.from(imageData, 'base64');
    } else {
      // Si ya es buffer
      buffer = Buffer.from(imageData);
    }
    
    const filePath = path.join(imagesDir, fileName);
    fs.writeFileSync(filePath, buffer);
    
    console.log(`✅ Imagen guardada: ${filePath}`);
    
    res.json({ 
      success: true, 
      fileName: fileName,
      localUrl: `http://localhost:3000/images/${fileName}`,
      savedPath: filePath
    });
    
  } catch (error) {
    console.error('❌ Error guardando imagen:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Servidor de guardado corriendo en puerto ${port}`);
  console.log(`📁 Guardando imágenes en: ${imagesDir}`);
});