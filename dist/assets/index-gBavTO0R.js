(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))c(e);new MutationObserver(e=>{for(const t of e)if(t.type==="childList")for(const a of t.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&c(a)}).observe(document,{childList:!0,subtree:!0});function g(e){const t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?t.credentials="include":e.crossOrigin==="anonymous"?t.credentials="omit":t.credentials="same-origin",t}function c(e){if(e.ep)return;e.ep=!0;const t=g(e);fetch(e.href,t)}})();function P(p){const r=document.getElementById("chart-line"),g=document.getElementById("chart-area"),c=document.getElementById("p95-stat-val"),e=document.getElementById("error-rate-stat-val"),t=document.getElementById("chart-indicator"),a=document.getElementById("chart-tooltip"),s=document.getElementById("btn-simulate-ok"),n=document.getElementById("btn-simulate-error"),d=document.getElementById("btn-simulate-slow"),i=document.getElementById("dashboard-connection-dot"),f=document.getElementById("dashboard-connection-text"),u=20,l=[];for(let o=0;o<u;o++){const v=Math.floor(80+Math.random()*60);l.push({latency:v,isError:!1,isSlow:!1,timestamp:new Date(Date.now()-(u-o)*2e3).toLocaleTimeString()})}function m(){if(!r||!g)return;const o=600,h=240-20-40,y=o/(u-1);let x="",T="";l.forEach((M,S)=>{const I=S*y;let w=220;M.isSlow?w=35:w=220-Math.min(M.latency,300)/300*h,S===0?(x+=`M ${I},${w}`,T+=`M ${I},220 L ${I},${w}`):(x+=` L ${I},${w}`,T+=` L ${I},${w}`),S===l.length-1&&(T+=` L ${I},220 Z`,t&&(t.setAttribute("cx",I.toString()),t.setAttribute("cy",w.toString()),t.classList.toggle("danger",M.isError||M.isSlow),t.style.opacity="1"))}),r.setAttribute("d",x),g.setAttribute("d",T);const B=l[l.length-1];B.isError||B.isSlow?(r.classList.add("danger"),g.classList.add("danger")):(r.classList.remove("danger"),g.classList.remove("danger")),A()}function A(){const o=[...l].map(y=>y.latency).sort((y,x)=>y-x),v=Math.floor(o.length*.95),b=o[v];c&&(c.textContent=`${b}ms`);const E=l.filter(y=>y.isError).length,h=(E/l.length*100).toFixed(1);e&&(e.textContent=`${h}%`,e.classList.toggle("error-text",E>0))}function C(o){l.shift(),l.push(o),m(),i&&f&&(i.className="conn-status",o.isError?(i.classList.add("error"),f.textContent="Alert: Tracing ERROR (500)",setTimeout(()=>{i.className="conn-status pulse",f.textContent="Live: Processing events"},3e3)):o.isSlow&&(i.classList.add("warning"),f.textContent=`Alert: High Latency Detected (${o.latency}ms)`,setTimeout(()=>{i.className="conn-status pulse",f.textContent="Live: Processing events"},3e3)))}let $=setInterval(()=>{const o=Math.floor(80+Math.random()*40);C({latency:o,isError:!1,isSlow:!1,timestamp:new Date().toLocaleTimeString()})},4e3);function k(o){clearInterval($);let v=100,b=!1,E=!1;o==="ok"?v=Math.floor(75+Math.random()*50):o==="slow"?(v=Math.floor(3100+Math.random()*400),E=!0):o==="error"&&(v=Math.floor(180+Math.random()*80),b=!0),C({latency:v,isError:b,isSlow:E,timestamp:new Date().toLocaleTimeString()}),p(o),$=setInterval(()=>{const h=Math.floor(85+Math.random()*35);C({latency:h,isError:!1,isSlow:!1,timestamp:new Date().toLocaleTimeString()})},4e3)}s==null||s.addEventListener("click",()=>k("ok")),d==null||d.addEventListener("click",()=>k("slow")),n==null||n.addEventListener("click",()=>k("error"));const L=document.getElementById("latency-chart");L==null||L.addEventListener("mousemove",o=>{if(!a||!L)return;const v=L.getBoundingClientRect(),b=o.clientX-v.left,E=v.width/(u-1),h=Math.round(b/E);if(h>=0&&h<l.length){const y=l[h];a.style.opacity="1",a.style.left=`${h/(u-1)*100}%`,a.style.top="15px",a.innerHTML=`
        <strong>${y.latency}ms</strong><br/>
        <span style="font-size:8px; color:var(--color-text-muted)">${y.timestamp}</span>
      `}}),L==null||L.addEventListener("mouseleave",()=>{a&&(a.style.opacity="0")}),m()}function D(){const p=document.querySelectorAll(".dash-tab"),r=document.querySelectorAll(".tab-content"),g=document.getElementById("logs-list"),c=document.getElementById("error-badge-count");let e=1;p.forEach(s=>{s.addEventListener("click",()=>{const n=s.getAttribute("data-tab");if(!n)return;p.forEach(i=>i.classList.remove("active")),r.forEach(i=>i.classList.remove("active")),s.classList.add("active");const d=document.getElementById(n);d==null||d.classList.add("active")})});function t(){const s=document.querySelectorAll(".log-card");s.forEach(n=>{n.getAttribute("data-bound")!=="true"&&(n.setAttribute("data-bound","true"),n.addEventListener("click",d=>{const i=d.target;if(i.classList.contains("stack-line")||i.closest(".stack-trace-container"))return;const f=n.classList.contains("expanded");s.forEach(u=>u.classList.remove("expanded")),f||n.classList.add("expanded")}))})}function a(s){if(!g)return;if(s==="ok"){console.log("DevTrace Agent: 200 OK captured.");return}const n=new Date().toLocaleTimeString();let d="";const i=`err_${Date.now()}`;if(s==="error"){e++,c&&(c.textContent=e.toString());const l=[{type:"ReferenceError: cartItem is not defined",route:"/api/v1/cart/add",file:"controllers/cart.js",line:87,code:"cartItem.quantity = parseInt(req.body.qty);",prevCode:"const dbCart = await Cart.findById(cartId);"},{type:"MongoServerError: connection pool timed out",route:"/api/v1/user/profile",file:"db/mongo.ts",line:204,code:"const conn = await pool.getConnection();",prevCode:"export async function getProfile(userId) {"},{type:"TypeError: Cannot read properties of undefined (reading 'id')",route:"/api/v1/auth/callback",file:"middleware/auth.ts",line:63,code:"const name = req.user.id;",prevCode:"if (!req.user) { // missing session check"}],m=l[Math.floor(Math.random()*l.length)];d=`
        <div class="log-card severity-danger" data-error-id="${i}">
          <div class="log-card-header">
            <span class="badge severity-badge bg-danger">500</span>
            <span class="log-timestamp">${n}</span>
            <span class="log-route">${m.route}</span>
          </div>
          <div class="log-title">${m.type}</div>
          
          <div class="log-collapsed-content">
            <div class="log-details-grid">
              <div><strong>Host:</strong> production-k8s-node-${Math.floor(1+Math.random()*4)}</div>
              <div><strong>User ID:</strong> user_3408b${Math.floor(100+Math.random()*900)}</div>
              <div><strong>IP:</strong> 172.16.89.${Math.floor(10+Math.random()*200)}</div>
              <div><strong>Engine:</strong> DevTrace Engine v1.2</div>
            </div>
            <div class="stack-trace-header">Stack Trace (${m.file}):</div>
            <div class="stack-trace-container">
              <div class="stack-line highlight"><span class="line-num">${m.line}</span> <span class="line-code">${m.code}</span> <span class="code-comment">&lt;-- Uncaught Exception</span></div>
              <div class="stack-line"><span class="line-num">${m.line-1}</span> <span class="line-code">${m.prevCode}</span></div>
              <div class="stack-line"><span class="line-num">${m.line-2}</span> <span class="line-code">/* auto-generated stack frames */</span></div>
            </div>
          </div>
        </div>
      `}else if(s==="slow"){const l=[{latency:"3.4s",route:"/api/v1/search?term=premium_homepage",db:"SELECT * FROM products WHERE MATCH(name, tags) AGAINST('premium')",reason:"Missing index on tags column"},{latency:"2.8s",route:"/api/v1/reports/pdf",db:"EXTERNAL_SERVICE: /generate-pdf-worker-3",reason:"Worker pool saturated"}],m=l[Math.floor(Math.random()*l.length)];d=`
        <div class="log-card severity-warning" data-error-id="${i}">
          <div class="log-card-header">
            <span class="badge severity-badge bg-warning">${m.latency}</span>
            <span class="log-timestamp">${n}</span>
            <span class="log-route">${m.route}</span>
          </div>
          <div class="log-title">WARNING: Endpoint response time exceeded SLA threshold (p95: 120ms)</div>
          
          <div class="log-collapsed-content">
            <div class="log-details-grid">
              <div><strong>Host:</strong> production-k8s-node-1</div>
              <div><strong>Query Latency:</strong> ${m.latency}</div>
              <div><strong>Gateway IP:</strong> 10.0.42.105</div>
              <div><strong>Trigger:</strong> Timeout Threshold (800ms)</div>
            </div>
            <div class="stack-trace-header">Trace Breakdown & Critical Path:</div>
            <div class="stack-trace-container">
              <div class="stack-line highlight"><span class="line-num">DB</span> <span class="line-code">${m.db}</span> <span class="code-comment">&lt;-- ${m.reason}</span></div>
              <div class="stack-line"><span class="line-num">API</span> <span class="line-code">res.status(200).json(results);</span></div>
            </div>
          </div>
        </div>
      `}g.insertAdjacentHTML("afterbegin",d),t();const f=document.getElementById("tab-btn-logs");f==null||f.click();const u=g.querySelector(`[data-error-id="${i}"]`);u&&(u.style.outline="1px solid var(--color-primary)",u.style.boxShadow="0 0 15px var(--color-primary-glow)",setTimeout(()=>{u.style.outline="none",u.style.boxShadow="none"},1500),setTimeout(()=>{u.click()},200))}return t(),{onInjectLog:a}}function q(){const p=document.querySelectorAll(".framework-btn"),r=document.getElementById("code-snippet-element"),g=document.getElementById("terminal-body"),c=document.getElementById("cta-install-cmd"),e=document.getElementById("editor-copy-btn"),t=document.getElementById("editor-copy-alert"),a={react:{install:"npm i devtrace-agent",cmd:"npm install devtrace-agent",code:`// Step 1: Initialize the tracking agent
import { devTrace } from 'devtrace-agent';

devTrace.init({
  dsn: "https://agent.devtrace.cloud/f981z201",
  environment: "production"
});

// Step 2: Live errors will now map straight to your stream console dashboard.`,termContent:`
        <div class="term-line prompt">npm install devtrace-agent</div>
        <div class="term-line success">✓ Installed devtrace-agent@1.2.4 (2.3s)</div>
        <div class="term-line prompt">node --require=devtrace-agent/init server.js</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `},node:{install:"npm i devtrace-agent",cmd:"npm install devtrace-agent",code:`// Step 1: Initialize DevTrace middleware
const express = require('express');
const { devTraceMiddleware } = require('devtrace-agent');

const app = express();

// Intercept uncaught API throw errors
app.use(devTraceMiddleware({
  dsn: "https://agent.devtrace.cloud/f981z201"
}));`,termContent:`
        <div class="term-line prompt">npm install devtrace-agent</div>
        <div class="term-line success">✓ Installed devtrace-agent@1.2.4 (2.3s)</div>
        <div class="term-line prompt">node app.js</div>
        <div class="term-line system">Listening on port 3000...</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `},go:{install:"go get github.com/devtrace/devtrace-go",cmd:"go get github.com/devtrace/devtrace-go",code:`// Step 1: Wrap HTTP router handlers
package main

import (
	"net/http"
	"github.com/devtrace/devtrace-go"
)

func main() {
	// Instruments all incoming context routes
	http.Handle("/api/", devtrace.Handler(myAPIHandler))
	http.ListenAndServe(":8080", nil)
}`,termContent:`
        <div class="term-line prompt">go get github.com/devtrace/devtrace-go</div>
        <div class="term-line success">✓ downloaded github.com/devtrace/devtrace-go v1.0.1</div>
        <div class="term-line prompt">go run main.go</div>
        <div class="term-line system pulse-text">⚡ Waiting for heartbeat...</div>
      `}};p.forEach(s=>{s.addEventListener("click",()=>{const n=s.getAttribute("data-framework");if(!n||!a[n])return;p.forEach(i=>i.classList.remove("active")),s.classList.add("active");const d=a[n];r&&(r.textContent=d.code),c&&(c.value=d.install),g&&(g.innerHTML="",g.innerHTML=d.termContent)})}),e==null||e.addEventListener("click",()=>{!r||!t||navigator.clipboard.writeText(r.textContent||"").then(()=>{t.classList.add("show"),setTimeout(()=>{t.classList.remove("show")},2e3)}).catch(s=>{console.error("Failed to copy code: ",s)})})}document.addEventListener("DOMContentLoaded",()=>{const p=document.getElementById("menu-toggle"),r=document.getElementById("mobile-menu"),g=document.querySelectorAll(".mobile-nav-link");p&&r&&(p.addEventListener("click",()=>{p.classList.toggle("open"),r.classList.toggle("open")}),g.forEach(n=>{n.addEventListener("click",()=>{p.classList.remove("open"),r.classList.remove("open")})}));const c=document.getElementById("navbar");window.addEventListener("scroll",()=>{window.scrollY>20?c==null||c.classList.add("scrolled"):c==null||c.classList.remove("scrolled")});const e=document.getElementById("cta-copy-btn"),t=document.getElementById("cta-install-cmd"),a=document.getElementById("cta-btn-text");e&&t&&a&&e.addEventListener("click",()=>{navigator.clipboard.writeText(t.value).then(()=>{a.textContent="Copied!",e.classList.add("btn-success-light"),setTimeout(()=>{a.textContent="Copy Install",e.classList.remove("btn-success-light")},2e3)}).catch(n=>{console.error("Failed to copy: ",n)})});const{onInjectLog:s}=D();P(s),q()});
