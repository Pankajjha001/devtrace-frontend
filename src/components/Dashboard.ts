// Dashboard Interactive States & Logs Event Stream
export function initDashboard() {
  const tabsList = document.querySelectorAll('.dash-tab');
  const tabsContent = document.querySelectorAll('.tab-content');
  const logsContainer = document.getElementById('logs-list');
  const errorBadge = document.getElementById('error-badge-count');

  let errorCount = 1;

  // Tab switching handles
  tabsList.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTabId = tab.getAttribute('data-tab');
      if (!targetTabId) return;

      // Reset actives
      tabsList.forEach(t => t.classList.remove('active'));
      tabsContent.forEach(content => content.classList.remove('active'));

      // Set active
      tab.classList.add('active');
      const targetContent = document.getElementById(targetTabId);
      targetContent?.classList.add('active');
    });
  });

  // Collapsible Error Logs Stack Trace Handler
  function bindExpandableLogs() {
    const cards = document.querySelectorAll('.log-card');
    cards.forEach(card => {
      // Avoid duplicate event listener bindings
      if (card.getAttribute('data-bound') === 'true') return;
      card.setAttribute('data-bound', 'true');

      card.addEventListener('click', (e) => {
        // Prevent action block if clicking inner buttons
        const target = e.target as HTMLElement;
        if (target.classList.contains('stack-line') || target.closest('.stack-trace-container')) {
          return;
        }

        // Toggle self expand
        const isExpanded = card.classList.contains('expanded');
        
        // Collapse all others
        cards.forEach(c => c.classList.remove('expanded'));

        if (!isExpanded) {
          card.classList.add('expanded');
        }
      });
    });
  }

  // Prepend new mock logs reaction
  function onInjectLog(type: 'ok' | 'slow' | 'error') {
    if (!logsContainer) return;

    if (type === 'ok') {
      // For general healthy requests, we don't clog the dashboard error panel stream,
      // but let's log to browser console to confirm connection.
      console.log('DevTrace Agent: 200 OK captured.');
      return;
    }

    const timestamp = new Date().toLocaleTimeString();
    let newCardHtml = '';
    const newId = `err_${Date.now()}`;

    if (type === 'error') {
      errorCount++;
      if (errorBadge) errorBadge.textContent = errorCount.toString();

      // Dynamic Error templates
      const errorTypes = [
        {
          type: 'ReferenceError: cartItem is not defined',
          route: '/api/v1/cart/add',
          file: 'controllers/cart.js',
          line: 87,
          code: 'cartItem.quantity = parseInt(req.body.qty);',
          prevCode: 'const dbCart = await Cart.findById(cartId);',
        },
        {
          type: 'MongoServerError: connection pool timed out',
          route: '/api/v1/user/profile',
          file: 'db/mongo.ts',
          line: 204,
          code: 'const conn = await pool.getConnection();',
          prevCode: 'export async function getProfile(userId) {',
        },
        {
          type: 'TypeError: Cannot read properties of undefined (reading \'id\')',
          route: '/api/v1/auth/callback',
          file: 'middleware/auth.ts',
          line: 63,
          code: 'const name = req.user.id;',
          prevCode: 'if (!req.user) { // missing session check',
        }
      ];

      const err = errorTypes[Math.floor(Math.random() * errorTypes.length)];

      newCardHtml = `
        <div class="log-card severity-danger" data-error-id="${newId}">
          <div class="log-card-header">
            <span class="badge severity-badge bg-danger">500</span>
            <span class="log-timestamp">${timestamp}</span>
            <span class="log-route">${err.route}</span>
          </div>
          <div class="log-title">${err.type}</div>
          
          <div class="log-collapsed-content">
            <div class="log-details-grid">
              <div><strong>Host:</strong> production-k8s-node-${Math.floor(1 + Math.random() * 4)}</div>
              <div><strong>User ID:</strong> user_3408b${Math.floor(100 + Math.random() * 900)}</div>
              <div><strong>IP:</strong> 172.16.89.${Math.floor(10 + Math.random() * 200)}</div>
              <div><strong>Engine:</strong> DevTrace Engine v1.2</div>
            </div>
            <div class="stack-trace-header">Stack Trace (${err.file}):</div>
            <div class="stack-trace-container">
              <div class="stack-line highlight"><span class="line-num">${err.line}</span> <span class="line-code">${err.code}</span> <span class="code-comment">&lt;-- Uncaught Exception</span></div>
              <div class="stack-line"><span class="line-num">${err.line - 1}</span> <span class="line-code">${err.prevCode}</span></div>
              <div class="stack-line"><span class="line-num">${err.line - 2}</span> <span class="line-code">/* auto-generated stack frames */</span></div>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'slow') {
      // Dynamic Slow Route templates
      const slowTypes = [
        {
          latency: '3.4s',
          route: '/api/v1/search?term=premium_homepage',
          db: 'SELECT * FROM products WHERE MATCH(name, tags) AGAINST(\'premium\')',
          reason: 'Missing index on tags column'
        },
        {
          latency: '2.8s',
          route: '/api/v1/reports/pdf',
          db: 'EXTERNAL_SERVICE: /generate-pdf-worker-3',
          reason: 'Worker pool saturated'
        }
      ];

      const slowItem = slowTypes[Math.floor(Math.random() * slowTypes.length)];

      newCardHtml = `
        <div class="log-card severity-warning" data-error-id="${newId}">
          <div class="log-card-header">
            <span class="badge severity-badge bg-warning">${slowItem.latency}</span>
            <span class="log-timestamp">${timestamp}</span>
            <span class="log-route">${slowItem.route}</span>
          </div>
          <div class="log-title">WARNING: Endpoint response time exceeded SLA threshold (p95: 120ms)</div>
          
          <div class="log-collapsed-content">
            <div class="log-details-grid">
              <div><strong>Host:</strong> production-k8s-node-1</div>
              <div><strong>Query Latency:</strong> ${slowItem.latency}</div>
              <div><strong>Gateway IP:</strong> 10.0.42.105</div>
              <div><strong>Trigger:</strong> Timeout Threshold (800ms)</div>
            </div>
            <div class="stack-trace-header">Trace Breakdown & Critical Path:</div>
            <div class="stack-trace-container">
              <div class="stack-line highlight"><span class="line-num">DB</span> <span class="line-code">${slowItem.db}</span> <span class="code-comment">&lt;-- ${slowItem.reason}</span></div>
              <div class="stack-line"><span class="line-num">API</span> <span class="line-code">res.status(200).json(results);</span></div>
            </div>
          </div>
        </div>
      `;
    }

    // Prepend to logs container
    logsContainer.insertAdjacentHTML('afterbegin', newCardHtml);

    // Bind event handles to newly added cards
    bindExpandableLogs();

    // Auto toggle tab to "Live Error Stream" so that users can witness the injection result!
    // But ONLY if they aren't already on it, to capture attention gracefully.
    const errorsTab = document.getElementById('tab-btn-logs');
    errorsTab?.click();

    // Highlight the newly injected card with a brief flash animation
    const newCard = logsContainer.querySelector(`[data-error-id="${newId}"]`) as HTMLElement;
    if (newCard) {
      newCard.style.outline = '1px solid var(--color-primary)';
      newCard.style.boxShadow = '0 0 15px var(--color-primary-glow)';
      
      setTimeout(() => {
        newCard.style.outline = 'none';
        newCard.style.boxShadow = 'none';
      }, 1500);

      // Autoexpand the newborn card to show detailed trace directly!
      setTimeout(() => {
        newCard.click();
      }, 200);
    }
  }

  // Initial runs
  bindExpandableLogs();

  return {
    onInjectLog
  };
}
