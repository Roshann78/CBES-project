const fs = require('fs');
const path = require('path');
const stripComments = require('strip-comments');

const srcDir = path.join(__dirname, 'src');

function getAllJsFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach((file) => {
    if (fs.statSync(dirPath + '/' + file).isDirectory()) {
      arrayOfFiles = getAllJsFiles(dirPath + '/' + file, arrayOfFiles);
    } else {
      if (file.endsWith('.js')) {
        arrayOfFiles.push(path.join(dirPath, '/', file));
      }
    }
  });

  return arrayOfFiles;
}

try {
  const allJsFiles = getAllJsFiles(srcDir);
  let processedCount = 0;

  allJsFiles.forEach((filePath) => {
    const code = fs.readFileSync(filePath, 'utf8');
    
    // strip-comments removes block (/* */) and line (//) comments safely
    // without messing up strings containing // like URLs.
    const strippedCode = stripComments(code);
    
    // Clean up excessive empty lines that might be left over from comment removal
    const cleanCode = strippedCode.replace(/^\s*[\r\n]/gm, '\n').replace(/\n{3,}/g, '\n\n');

    fs.writeFileSync(filePath, cleanCode, 'utf8');
    processedCount++;
  });

  console.log(`✅ Successfully stripped comments from ${processedCount} JavaScript files.`);
} catch (error) {
  console.error('Error stripping comments:', error);
}
