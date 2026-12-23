import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const serverProc = spawn(process.execPath, ['server/index.js'], {
  stdio: 'inherit',
});

const viteProc = spawn(npmCmd, ['run', 'dev'], {
  stdio: 'inherit',
  shell: isWindows,
});

function shutdown(signal) {
  serverProc.kill(signal);
  viteProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

serverProc.on('exit', (code) => {
  if (code && code !== 0) {
    viteProc.kill();
    process.exit(code);
  }
});

viteProc.on('exit', (code) => {
  serverProc.kill();
  process.exit(code ?? 0);
});
