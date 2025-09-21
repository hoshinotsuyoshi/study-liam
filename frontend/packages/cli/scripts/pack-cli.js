#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const packageJsonPath = path.join(__dirname, '..', 'package.json')
const backupPath = path.join(__dirname, '..', 'package.json.backup')

const action = process.argv[2]

if (action === 'pre') {
  // Pre-pack: backup original and create modified version without @liam-hq/* packages
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))

  // Backup original
  fs.writeFileSync(backupPath, JSON.stringify(packageJson, null, 2))

  // Filter out @liam-hq/* packages from dependencies
  if (packageJson.dependencies) {
    const filteredDeps = {}
    for (const [dep, version] of Object.entries(packageJson.dependencies)) {
      if (!dep.startsWith('@liam-hq/')) {
        filteredDeps[dep] = version
      }
    }
    packageJson.dependencies = filteredDeps
  }

  // Filter out @liam-hq/* packages from devDependencies
  if (packageJson.devDependencies) {
    const filteredDevDeps = {}
    for (const [dep, version] of Object.entries(packageJson.devDependencies)) {
      if (!dep.startsWith('@liam-hq/')) {
        filteredDevDeps[dep] = version
      }
    }
    packageJson.devDependencies = filteredDevDeps
  }

  // Write modified package.json
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2))
} else if (action === 'post') {
  // Post-pack: restore original
  if (fs.existsSync(backupPath)) {
    const backup = fs.readFileSync(backupPath, 'utf8')
    fs.writeFileSync(packageJsonPath, backup)
    fs.unlinkSync(backupPath)
  }
} else {
  console.error('Usage: node pack-cli.js [pre|post]')
  process.exit(1)
}
