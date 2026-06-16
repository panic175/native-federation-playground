const ALLOWED_FILE_EXTENSIONS = new Set(['mjs', 'js', 'mts', 'ts', 'jsx', 'tsx', 'json']);
const noopLogger = { warn: () => {}, debug: () => {} };

function buggyCheckForInvalidImports(importList, type) {
    const importsWithDot = [];
    for (const mappingImport of importList) {
        if (mappingImport.indexOf('.') < 0) continue;
        const queryIndex = mappingImport.search(/[?#]/);
        const sanitizedImport = queryIndex >= 0 ? mappingImport.slice(0, queryIndex) : mappingImport;
        const segmentStart = sanitizedImport.lastIndexOf('/') + 1;
        const dotIndex = sanitizedImport.lastIndexOf('.');
        if (dotIndex < segmentStart) {
            importsWithDot.push(mappingImport);
            continue;
        }
        const extension = sanitizedImport.slice(dotIndex + 1);
        if (!ALLOWED_FILE_EXTENSIONS.has(extension)) {
            importsWithDot.push(mappingImport);
        }
    }
    if (importsWithDot.length > 0) {
        importsWithDot.forEach(e => noopLogger.warn(`Import '${e}' contains a bad dot (.) import.`));
        throw new Error(`Invalid '${type}' config. Invalid imports paths detected, consider using a barrel import instead.`);
    }
}

function fixedCheckForInvalidImports(importList, type) {
    const importsWithDot = [];
    for (const mappingImport of importList) {
        if (mappingImport.indexOf('.') < 0) continue;
        const queryIndex = mappingImport.search(/[?#]/);
        const sanitizedImport = queryIndex >= 0 ? mappingImport.slice(0, queryIndex) : mappingImport;
        const segmentStart = sanitizedImport.lastIndexOf('/') + 1;
        const lastSegment = sanitizedImport.slice(segmentStart);
        const dotIndex = lastSegment.lastIndexOf('.');
        if (dotIndex < 0) continue;
        const extension = lastSegment.slice(dotIndex + 1);
        if (!ALLOWED_FILE_EXTENSIONS.has(extension)) {
            importsWithDot.push(mappingImport);
        }
    }
    if (importsWithDot.length > 0) {
        importsWithDot.forEach(e => noopLogger.warn(`Import '${e}' contains a bad dot (.) import.`));
        throw new Error(`Invalid '${type}' config. Invalid imports paths detected, consider using a barrel import instead.`);
    }
}

function test(description, fn, input, expectedError) {
    try {
        fn(input, 'test');
        if (expectedError) {
            console.log(`  FAIL: ${description} — expected error but got none`);
            return false;
        }
        console.log(`  PASS: ${description}`);
        return true;
    } catch (e) {
        if (expectedError) {
            console.log(`  PASS: ${description} — correctly rejected (${e.message})`);
            return true;
        }
        console.log(`  FAIL: ${description} — unexpected error: ${e.message}`);
        return false;
    }
}

const validImports = [
    ['chart.js', 'package name with dot but .js is an allowed extension'],
    ['./projects/lib.v2/index', 'dot in directory name (lib.v2), no file extension'],
    ['./build/2.0/shared', 'dot in directory name (2.0), no file extension'],
    ['@angular/core', 'scoped package name (no dots)'],
    ['rxjs/ajax', 'package subpath (no dots)'],
    ['./foo.component.ts', 'file with allowed extension .ts'],
    ['@angular/common/http', 'scoped subpath (no dots)'],
];

const invalidImports = [
    ['./foo.bar', 'file with disallowed extension .bar'],
    ['./foo.component.scss', 'file with disallowed extension .scss'],
];

let allPassed = true;

console.log('\n=== BUGGY VERSION ===\n');
for (const [path, desc] of validImports) {
    allPassed &= test(desc, buggyCheckForInvalidImports, [path], false);
}
for (const [path, desc] of invalidImports) {
    allPassed &= test(desc, buggyCheckForInvalidImports, [path], true);
}

console.log('\n=== FIXED VERSION ===\n');
for (const [path, desc] of validImports) {
    allPassed &= test(desc, fixedCheckForInvalidImports, [path], false);
}
for (const [path, desc] of invalidImports) {
    allPassed &= test(desc, fixedCheckForInvalidImports, [path], true);
}

if (allPassed) {
    console.log('\n✓ All tests passed\n');
} else {
    console.log('\n✗ Some tests failed\n');
    process.exit(1);
}
