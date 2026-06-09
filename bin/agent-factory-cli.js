#!/usr/bin/env node
// Bin shim · register ts-node pinned to OUR tsconfig, then load cli.ts.
// This is what lets the global install work without a pre-build step.

'use strict';

const path = require('path');
const pkgDir = path.resolve(__dirname, '..');

// Pin ts-node to our tsconfig so `moduleResolution: node` etc. apply
// regardless of where the user invoked the binary.
process.env.TS_NODE_PROJECT = path.join(pkgDir, 'tsconfig.json');
process.env.TS_NODE_TRANSPILE_ONLY = process.env.TS_NODE_TRANSPILE_ONLY ?? 'true';

require('ts-node').register({
  transpileOnly: true,
  project: process.env.TS_NODE_PROJECT,
});

require(path.join(pkgDir, 'ai-agents', 'cli.ts'));
