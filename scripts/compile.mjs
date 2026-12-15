import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'

const sources = ['single_phase.c', 'three_phase.c']
const run = (cmd, args = []) => execFileSync(cmd, args, { stdio: 'inherit' })

if (process.argv[2] === 'wasm') {
  const local = 'node_modules/@ryoppippi/zig-win32-x64/zig.exe'
  const zig = process.env.ZIG || (existsSync(local) ? local : 'zig')
  mkdirSync('public/wasm', { recursive: true })
  run(zig, ['cc', '-target', 'wasm32-wasi', '-mexec-model=reactor', '-O2', '-g0', '-Wl,--strip-all',
    ...sources, 'native/wasm_bridge.c', '-o', 'public/wasm/circuits.wasm'])
} else {
  mkdirSync('build', { recursive: true })
  const exe = 'build/regression' + (process.platform === 'win32' ? '.exe' : '')
  run(process.env.CC || 'gcc', ['-std=c11', '-Wall', '-Wextra', '-Wpedantic', '-Werror', '-O2', ...sources, 'test_circuits.c', '-lm', '-o', exe])
  run('./' + exe)
}
