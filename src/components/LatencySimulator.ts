// Latency Telemetry Live Chart Simulator
export interface TelemetryPoint {
  latency: number;
  isError: boolean;
  isSlow: boolean;
  timestamp: string;
}

export function initLatencySimulator(
  onLogCallback: (type: 'ok' | 'slow' | 'error') => void
) {
  const chartLine = document.getElementById('chart-line') as SVGPathElement | null;
  const chartArea = document.getElementById('chart-area') as SVGPathElement | null;
  const p95Stat = document.getElementById('p95-stat-val');
  const errorRateStat = document.getElementById('error-rate-stat-val');
  const chartIndicator = document.getElementById('chart-indicator') as SVGCircleElement | null;
  const tooltip = document.getElementById('chart-tooltip');

  // Control Buttons
  const btnOk = document.getElementById('btn-simulate-ok');
  const btnError = document.getElementById('btn-simulate-error');
  const btnSlow = document.getElementById('btn-simulate-slow');

  // Connection Indicator
  const connectionDot = document.getElementById('dashboard-connection-dot');
  const connectionText = document.getElementById('dashboard-connection-text');

  // Data Queue - 20 points
  const maxPoints = 20;
  const data: TelemetryPoint[] = [];

  // Initialize with baseline healthy points (80-140ms)
  for (let i = 0; i < maxPoints; i++) {
    const baselineSpeed = Math.floor(80 + Math.random() * 60);
    data.push({
      latency: baselineSpeed,
      isError: false,
      isSlow: false,
      timestamp: new Date(Date.now() - (maxPoints - i) * 2000).toLocaleTimeString()
    });
  }

  // Draw SVG Paths based on current data
  function renderChart() {
    if (!chartLine || !chartArea) return;

    const width = 600;
    const height = 240;
    const paddingBottom = 20;
    const paddingTop = 40;
    const usableHeight = height - paddingBottom - paddingTop; // 180px

    const stepX = width / (maxPoints - 1);
    let linePath = '';
    let areaPath = '';

    // Track state of line for color shifts

    data.forEach((point, i) => {
      const x = i * stepX;
      
      // Calculate Y coordinate: normal scale is 0 to 300ms, map to 220 -> 40
      // For slow points (eg. 3400ms), we clamp Y to 35 for dramatic visuals
      let y = 220;
      if (point.isSlow) {
        y = 35;
      } else {
        const cappedLatency = Math.min(point.latency, 300);
        y = 220 - (cappedLatency / 300) * usableHeight;
      }

      if (i === 0) {
        linePath += `M ${x},${y}`;
        areaPath += `M ${x},220 L ${x},${y}`;
      } else {
        linePath += ` L ${x},${y}`;
        areaPath += ` L ${x},${y}`;
      }

      if (i === data.length - 1) {
        areaPath += ` L ${x},220 Z`;
        
        // Position the indicator dot on the newest point
        if (chartIndicator) {
          chartIndicator.setAttribute('cx', x.toString());
          chartIndicator.setAttribute('cy', y.toString());
          chartIndicator.classList.toggle('danger', point.isError || point.isSlow);
          chartIndicator.style.opacity = '1';
        }
      }
    });

    chartLine.setAttribute('d', linePath);
    chartArea.setAttribute('d', areaPath);

    // Apply color states depending on latest event alert status
    const latest = data[data.length - 1];
    if (latest.isError || latest.isSlow) {
      chartLine.classList.add('danger');
      chartArea.classList.add('danger');
    } else {
      chartLine.classList.remove('danger');
      chartArea.classList.remove('danger');
    }

    updateStats();
  }

  // Update aggregated statistics headers
  function updateStats() {
    // P95 calculation
    const sorted = [...data].map(p => p.latency).sort((a, b) => a - b);
    const index = Math.floor(sorted.length * 0.95);
    const p95 = sorted[index];
    if (p95Stat) {
      p95Stat.textContent = `${p95}ms`;
    }

    // Error percentage calculation
    const errors = data.filter(p => p.isError).length;
    const errorPct = ((errors / data.length) * 100).toFixed(1);
    if (errorRateStat) {
      errorRateStat.textContent = `${errorPct}%`;
      errorRateStat.classList.toggle('error-text', errors > 0);
    }
  }

  // Push new event and slide queue
  function addPoint(point: TelemetryPoint) {
    data.shift();
    data.push(point);
    renderChart();

    // Trigger pulse dot state activity feedback
    if (connectionDot && connectionText) {
      connectionDot.className = 'conn-status';
      if (point.isError) {
        connectionDot.classList.add('error');
        connectionText.textContent = `Alert: Tracing ERROR (500)`;
        setTimeout(() => {
          connectionDot.className = 'conn-status pulse';
          connectionText.textContent = `Live: Processing events`;
        }, 3000);
      } else if (point.isSlow) {
        connectionDot.classList.add('warning');
        connectionText.textContent = `Alert: High Latency Detected (${point.latency}ms)`;
        setTimeout(() => {
          connectionDot.className = 'conn-status pulse';
          connectionText.textContent = `Live: Processing events`;
        }, 3000);
      }
    }
  }

  // Background automation: add random healthy beats
  let intervalId = setInterval(() => {
    const latency = Math.floor(80 + Math.random() * 40);
    addPoint({
      latency,
      isError: false,
      isSlow: false,
      timestamp: new Date().toLocaleTimeString()
    });
  }, 4000);

  // Manual Trigger events
  function handleManualEvent(type: 'ok' | 'slow' | 'error') {
    // Clear auto timer interval briefly to prevent overlaps
    clearInterval(intervalId);
    
    let latency = 100;
    let isError = false;
    let isSlow = false;

    if (type === 'ok') {
      latency = Math.floor(75 + Math.random() * 50);
    } else if (type === 'slow') {
      latency = Math.floor(3100 + Math.random() * 400); // Exceeds normal range
      isSlow = true;
    } else if (type === 'error') {
      latency = Math.floor(180 + Math.random() * 80);
      isError = true;
    }

    addPoint({
      latency,
      isError,
      isSlow,
      timestamp: new Date().toLocaleTimeString()
    });

    // Notify logs stream controller callback
    onLogCallback(type);

    // Resume background telemetry loop
    intervalId = setInterval(() => {
      const speed = Math.floor(85 + Math.random() * 35);
      addPoint({
        latency: speed,
        isError: false,
        isSlow: false,
        timestamp: new Date().toLocaleTimeString()
      });
    }, 4000);
  }

  // Bind Click events
  btnOk?.addEventListener('click', () => handleManualEvent('ok'));
  btnSlow?.addEventListener('click', () => handleManualEvent('slow'));
  btnError?.addEventListener('click', () => handleManualEvent('error'));

  // SVG Chart Tooltip interactive triggers
  const chartSvg = document.getElementById('latency-chart');
  chartSvg?.addEventListener('mousemove', (e) => {
    if (!tooltip || !chartSvg) return;
    const rect = chartSvg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    // Find closest index point
    const stepX = rect.width / (maxPoints - 1);
    const index = Math.round(x / stepX);
    
    if (index >= 0 && index < data.length) {
      const point = data[index];
      
      // Position tooltip near cursor
      tooltip.style.opacity = '1';
      tooltip.style.left = `${(index / (maxPoints - 1)) * 100}%`;
      tooltip.style.top = `15px`;
      tooltip.innerHTML = `
        <strong>${point.latency}ms</strong><br/>
        <span style="font-size:8px; color:var(--color-text-muted)">${point.timestamp}</span>
      `;
    }
  });

  chartSvg?.addEventListener('mouseleave', () => {
    if (tooltip) tooltip.style.opacity = '0';
  });

  // Initial render calls
  renderChart();
}
