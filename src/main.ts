// Entry Point for DevTrace Landing Page
import { initLatencySimulator } from './components/LatencySimulator';
import { initDashboard } from './components/Dashboard';
import { initCodeSnippet } from './components/CodeSnippet';

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Hamburger Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    // Close mobile menu when links are clicked
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // Sticky border scroll effect for Navigation Header
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  // Hero Copy-to-Clipboard Action
  const copyBtn = document.getElementById('cta-copy-btn');
  const installCmd = document.getElementById('cta-install-cmd') as HTMLInputElement | null;
  const btnText = document.getElementById('cta-btn-text');

  if (copyBtn && installCmd && btnText) {
    copyBtn.addEventListener('click', () => {
      // Select input context and copy
      navigator.clipboard.writeText(installCmd.value)
        .then(() => {
          btnText.textContent = 'Copied!';
          copyBtn.classList.add('btn-success-light');
          
          setTimeout(() => {
            btnText.textContent = 'Copy Install';
            copyBtn.classList.remove('btn-success-light');
          }, 2000);
        })
        .catch(err => {
          console.error('Failed to copy: ', err);
        });
    });
  }

  // Initialize components
  const { onInjectLog } = initDashboard();
  initLatencySimulator(onInjectLog);
  initCodeSnippet();
});
