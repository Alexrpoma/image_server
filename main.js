const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3000;

// Configurar CORS y body parser
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.raw({ type: 'application/octet-stream', limit: '50mb' }));

// Ruta de tu carpeta de imágenes
const imagesDir = 'D:\\Workspace\\Software_engineering\\VivaSoft\\AI\\n8n\\images';

// Crear carpeta si no existe
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
  console.log(`Carpeta creada: ${imagesDir}`);
}

// 🆕 SERVIR IMÁGENES ESTÁTICAS - Esta línea hace la magia
app.use('/images', express.static(imagesDir));

// 🆕 Endpoint para listar todas las imágenes disponibles
app.get('/images-list', (req, res) => {
  try {
    const files = fs.readdirSync(imagesDir);
    const imageFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'].includes(ext);
    });
    
    const imageUrls = imageFiles.map(file => ({
      fileName: file,
      url: `http://localhost:${port}/images/${file}`,
      path: path.join(imagesDir, file)
    }));
    
    res.json({
      success: true,
      count: imageUrls.length,
      images: imageUrls
    });
  } catch (error) {
    console.error('❌ Error listando imágenes:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🆕 Endpoint para verificar si una imagen existe
app.get('/images/:fileName/exists', (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(imagesDir, fileName);
    const exists = fs.existsSync(filePath);
    
    res.json({
      fileName: fileName,
      exists: exists,
      url: exists ? `http://localhost:${port}/images/${fileName}` : null
    });
  } catch (error) {
    console.error('❌ Error verificando imagen:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para guardar imágenes desde n8n Docker (modificado)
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
      // 🆕 URL actualizada para usar el mismo servidor
      imageUrl: `http://localhost:${port}/images/${fileName}`,
      savedPath: filePath,
      // Información adicional útil
      fileSize: buffer.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error guardando imagen:', error);
    res.status(500).json({ error: error.message });
  }
});

// 🆕 Endpoint de salud/estado del servidor
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    server: 'Image Storage Server',
    port: port,
    imagesDirectory: imagesDir,
    timestamp: new Date().toISOString()
  });
});

// 🆕 Ruta raíz con información del servidor
app.get('/', (req, res) => {
  res.json({
    message: '🖼️ Servidor de Guardado y Servido de Imágenes',
    endpoints: {
      'POST /save-image': 'Guardar nueva imagen',
      'GET /images/:filename': 'Acceder a imagen específica',
      'GET /images-list': 'Listar todas las imágenes',
      'GET /images/:filename/exists': 'Verificar si imagen existe',
      'GET /health': 'Estado del servidor'
    },
    imagesDirectory: imagesDir,
    port: port
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${port}`);
  console.log(`📁 Guardando imágenes en: ${imagesDir}`);
  console.log(`🖼️  Imágenes accesibles en: http://localhost:${port}/images/`);
  console.log(`📋 Lista de imágenes en: http://localhost:${port}/images-list`);
  console.log(`ℹ️  Información del servidor en: http://localhost:${port}/`);
});