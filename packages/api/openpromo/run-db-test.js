#!/usr/bin/env node

// Simple Node.js script to run the database test
const { spawn } = require('child_process');
const path = require('path');

console.log('🧪 Running database test...\n');

// Use tsx to run the TypeScript file
const testFile = path.join(__dirname, 'src', 'test-db.ts');
const child = spawn('npx', ['tsx', testFile], {
    stdio: 'inherit',
    cwd: __dirname
});

child.on('close', (code) => {
    console.log(`\n📋 Test process exited with code ${code}`);
    if (code === 0) {
        console.log('✅ Database test completed successfully!');
    } else {
        console.log('❌ Database test failed!');
    }
});

child.on('error', (err) => {
    console.error('❌ Failed to start test process:', err.message);
    console.log('\n💡 Make sure you have tsx installed:');
    console.log('   npm install -g tsx');
    console.log('   or run: npx tsx src/test-db.ts');
});
