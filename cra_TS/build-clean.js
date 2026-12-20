#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Function to recursively find and remove console logs from JS files
function removeConsoleLogs(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      removeConsoleLogs(filePath);
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Remove various console statements
      const consoleRegex = /console\.(log|info|debug|warn|error|trace|table|group|groupEnd|time|timeEnd|count|clear)\s*\([^)]*\)\s*;?/g;
      content = content.replace(consoleRegex, '');
      
      // Remove console statements that span multiple lines
      const multiLineConsoleRegex = /console\.(log|info|debug|warn|error|trace|table|group|groupEnd|time|timeEnd|count|clear)\s*\([\s\S]*?\)\s*;?/g;
      content = content.replace(multiLineConsoleRegex, '');
      
      fs.writeFileSync(filePath, content);
      console.log(`Cleaned: ${filePath}`);
    }
  });
}

// Run the cleaning process
console.log('🧹 Starting console log removal...');
removeConsoleLogs('./build');
console.log('✅ Console logs removed from build files!');
