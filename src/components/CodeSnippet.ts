// Dynamic SDK Code Switcher & Terminal Simulator
export function initCodeSnippet() {
  const frameworkBtns = document.querySelectorAll('.framework-btn');
  const codeElement = document.getElementById('code-snippet-element');
  const terminalBody = document.getElementById('terminal-body');
  const installCmd = document.getElementById('cta-install-cmd') as HTMLInputElement | null;

  // Code Editor Copy handles
  const copyBtn = document.getElementById('editor-copy-btn');
  const copyAlert = document.getElementById('editor-copy-alert');

  // Multi-Framework Code Map
  const codeTemplates: Record<string, { code: string; install: string; cmd: string; termContent: string }> = {
    react: {
      install: 'npm i devtrace-agent',
      cmd: 'npm install devtrace-agent',
      code: `// Step 1: Initialize the tracking agent
import { devTrace } from 'devtrace-agent';

devTrace.init({
  dsn: "https://agent.devtrace.cloud/f981z201",
  environment: "production"
});

// Step 2: Live errors will now map straight to your stream console dashboard.`,
      termContent: `
        <div class="term-line prompt">npm install devtrace-agent</div>
        <div class="term-line success">✓ Installed devtrace-agent@1.2.4 (2.3s)</div>
        <div class="term-line prompt">node --require=devtrace-agent/init server.js</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `
    },
    node: {
      install: 'npm i devtrace-agent',
      cmd: 'npm install devtrace-agent',
      code: `// Step 1: Initialize DevTrace middleware
const express = require('express');
const { devTraceMiddleware } = require('devtrace-agent');

const app = express();

// Intercept uncaught API throw errors
app.use(devTraceMiddleware({
  dsn: "https://agent.devtrace.cloud/f981z201"
}));`,
      termContent: `
        <div class="term-line prompt">npm install devtrace-agent</div>
        <div class="term-line success">✓ Installed devtrace-agent@1.2.4 (2.3s)</div>
        <div class="term-line prompt">node app.js</div>
        <div class="term-line system">Listening on port 3000...</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `
    },
    go: {
      install: 'go get github.com/devtrace/devtrace-go',
      cmd: 'go get github.com/devtrace/devtrace-go',
      code: `// Step 1: Wrap HTTP router handlers
package main

import (
	"net/http"
	"github.com/devtrace/devtrace-go"
)

func main() {
	// Instruments all incoming context routes
	http.Handle("/api/", devtrace.Handler(myAPIHandler))
	http.ListenAndServe(":8080", nil)
}`,
      termContent: `
        <div class="term-line prompt">go get github.com/devtrace/devtrace-go</div>
        <div class="term-line success">✓ downloaded github.com/devtrace/devtrace-go v1.0.1</div>
        <div class="term-line prompt">go run main.go</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `
    }
  };

  // Switch Selected Framework
  frameworkBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const framework = btn.getAttribute('data-framework');
      if (!framework || !codeTemplates[framework]) return;

      // Toggle active states
      frameworkBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const template = codeTemplates[framework];

      // Update source text code
      if (codeElement) {
        codeElement.textContent = template.code;
      }

      // Update CTA install text script command
      if (installCmd) {
        installCmd.value = template.install;
      }

      // Update Terminal Panel
      if (terminalBody) {
        terminalBody.innerHTML = '';
        
        // Sim writing text lines
        terminalBody.innerHTML = template.termContent;
      }
    });
  });

  // Editor Copy Action handler
  copyBtn?.addEventListener('click', () => {
    if (!codeElement || !copyAlert) return;

    navigator.clipboard.writeText(codeElement.textContent || '')
      .then(() => {
        copyAlert.classList.add('show');
        setTimeout(() => {
          copyAlert.classList.remove('show');
        }, 2000);
      })
      .catch(err => {
        console.error('Failed to copy code: ', err);
      });
  });
}
