const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');

function getAllJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      getAllJsFiles(filePath, fileList);
    } else if (file.endsWith('.js')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  const originalContent = content;
  
  // Pattern to match: from './something' or from '../something'
  const importRegex = /(from\s+['"])(\.[^'"]+)(['"])/g;
  
  content = content.replace(importRegex, (match, prefix, importPath, suffix) => {
    // Skip if already has .js, .mjs, .cjs, or .json extension
    if (importPath.match(/\.(m?js|cjs|json)$/)) {
      return match;
    }
    
    // Resolve the import path relative to the current file
    const fileDir = path.dirname(filePath);
    const resolvedPath = path.resolve(fileDir, importPath);
    
    try {
      const stat = fs.statSync(resolvedPath);
      
      if (stat.isDirectory()) {
        // Check if index.js exists in the directory
        const indexPath = path.join(resolvedPath, 'index.js');
        if (fs.existsSync(indexPath)) {
          return `${prefix}${importPath}/index.js${suffix}`;
        }
      }
    } catch (err) {
      // Path doesn't exist as directory, check if it's a file without extension
      const jsFilePath = resolvedPath + '.js';
      if (fs.existsSync(jsFilePath)) {
        return `${prefix}${importPath}.js${suffix}`;
      }
    }
    
    return match;
  });
  
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✓ Fixed imports in ${path.relative(process.cwd(), filePath)}`);
    return true;
  }
  
  return false;
}

// Main execution
console.log('🔧 Fixing ES module imports...');
const jsFiles = getAllJsFiles(distDir);
let fixedCount = 0;

jsFiles.forEach(file => {
  if (fixImportsInFile(file)) {
    fixedCount++;
  }
});

console.log(`✅ Fixed ${fixedCount} file(s)`);
