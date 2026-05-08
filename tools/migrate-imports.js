/**
 * Script untuk migrate import statements
 * Dari: customSupabaseClient
 * Ke: dbClient
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, '..', 'src');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    
    if (fs.statSync(filePath).isDirectory()) {
      arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(filePath);
    }
  });

  return arrayOfFiles;
}

function migrateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Pattern 1: import customSupabaseClient from '@/lib/customSupabaseClient'
  if (content.includes("from '@/lib/customSupabaseClient'")) {
    content = content.replace(
      /import\s+customSupabaseClient\s+from\s+['"]@\/lib\/customSupabaseClient['"]/g,
      "import dbClient from '@/lib/dbClient'"
    );
    modified = true;
  }

  // Pattern 2: import { customSupabaseClient } from '@/lib/customSupabaseClient'
  if (content.includes("from '@/lib/customSupabaseClient'")) {
    content = content.replace(
      /import\s+\{\s*customSupabaseClient\s*\}\s+from\s+['"]@\/lib\/customSupabaseClient['"]/g,
      "import { dbClient } from '@/lib/dbClient'"
    );
    modified = true;
  }

  // Pattern 3: Replace usage customSupabaseClient -> dbClient
  if (content.includes('customSupabaseClient')) {
    content = content.replace(/customSupabaseClient/g, 'dbClient');
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }

  return false;
}

console.log('🔄 Starting import migration...\n');

const files = getAllFiles(srcDir);
let migratedCount = 0;

files.forEach((file) => {
  const relativePath = path.relative(process.cwd(), file);
  
  if (migrateFile(file)) {
    console.log(`✅ Migrated: ${relativePath}`);
    migratedCount++;
  }
});

console.log(`\n✨ Migration complete! ${migratedCount} files updated.`);
