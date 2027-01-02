(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeBtn = document.getElementById('theme-toggle');
  var menuBtn = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('nav-mobile');

  /* ----------------------------------------------------------
     1. THEME TOGGLE
     ---------------------------------------------------------- */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('hb-theme', next);
    } catch (e) {
      /* ignore storage errors */
    }
  });

  /* ----------------------------------------------------------
     2. HEADER SCROLL STATE
     ---------------------------------------------------------- */
  function updateHeaderScroll() {
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });

  /* ----------------------------------------------------------
     3. MOBILE NAVIGATION
     ---------------------------------------------------------- */
  function setMobileMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.classList.toggle('open', open);
  }

  menuBtn.addEventListener('click', function () {
    var isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setMobileMenu(!isOpen);
  });

  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      setMobileMenu(false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      menuBtn.focus();
    }
  });

  /* ----------------------------------------------------------
     4. ACTIVE NAV LINK HIGHLIGHT
     ---------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop .nav-link'));
  var sections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      if (window.scrollY < 160) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
        });
        return;
      }
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });

    window.addEventListener('scroll', function () {
      if (window.scrollY < 160) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
        });
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     5. SUBTLE SCROLL REVEAL
     ---------------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) {
      el.classList.add('visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------
     6. COPY EMAIL BUTTON
     ---------------------------------------------------------- */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyFeedback = document.getElementById('copy-feedback');
  var copyTimer = null;

  copyBtn.addEventListener('click', function () {
    var email = copyBtn.getAttribute('data-email');
    function showMsg(msg) {
      copyFeedback.textContent = msg;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyFeedback.textContent = '';
      }, 2600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () {
        showMsg('Email copied to clipboard.');
      }).catch(function () {
        fallbackCopy(email, showMsg);
      });
    } else {
      fallbackCopy(email, showMsg);
    }
  });

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done('Email copied to clipboard.');
    } catch (err) {
      done('Copy unavailable — use harishbalajis2005@gmail.com');
    }
    document.body.removeChild(ta);
  }

  /* ----------------------------------------------------------
     7. RESUME MODAL (PRINT / SAVE PDF & HTML DOWNLOAD)
     ---------------------------------------------------------- */
  var openResumeBtn = document.getElementById('open-resume-btn');
  var closeResumeBtn = document.getElementById('close-resume-btn');
  var printResumeBtn = document.getElementById('print-resume-btn');
  var downloadResumeBtn = document.getElementById('download-resume-html-btn');
  var resumeModal = document.getElementById('resume-modal');
  var resumeSheet = document.getElementById('resume-sheet');
  var lastFocused = null;

  function openResumeModal() {
    lastFocused = document.activeElement;
    resumeModal.hidden = false;
    resumeModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeResumeBtn.focus();
  }

  function closeResumeModal() {
    resumeModal.classList.remove('open');
    resumeModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  openResumeBtn.addEventListener('click', openResumeModal);
  closeResumeBtn.addEventListener('click', closeResumeModal);

  resumeModal.addEventListener('click', function (e) {
    if (e.target === resumeModal) {
      closeResumeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && resumeModal.classList.contains('open')) {
      closeResumeModal();
    }
  });

  printResumeBtn.addEventListener('click', function () {
    document.body.classList.add('printing-resume');
    window.print();
  });

  window.addEventListener('afterprint', function () {
    document.body.classList.remove('printing-resume');
  });

  downloadResumeBtn.addEventListener('click', function () {
    var exportCss = '*{box-sizing:border-box;}body{margin:20px auto;padding:0 12px;background:#EEF2F7;color:#0B1B34;}@page{size:A4;margin:8mm;}@media print{body{margin:0;padding:0;background:#FFFFFF;}.resume-sheet{max-width:none;border:none;border-radius:0;box-shadow:none;}.rs-body{grid-template-columns:minmax(0,1.68fr) minmax(0,1fr) !important;}.rs-side{border-left:1px solid #E2E8F2 !important;border-top:none !important;}}' + '.resume-sheet { position: relative; max-width: 810px; margin-inline: auto; background: #FFFFFF; color: #0B1B34; border: 1px solid #D6E0EE; border-radius: 10px; overflow: hidden; box-shadow: 0 10px 30px rgba(11, 27, 52, 0.08); font-family: \'Inter\', system-ui, -apple-system, \'Segoe UI\', Roboto, sans-serif; font-size: 0.81rem; line-height: 1.46; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .rs-accent-bar { height: 5px; background: linear-gradient(90deg, #1D4ED8 0%, #1D4ED8 72%, #D97706 72%, #D97706 100%); } .rs-header { display: flex; align-items: center; justify-content: space-between; gap: 1.25rem; padding: 1.35rem 1.7rem 1.1rem; background: #0B1B34; color: #F8FAFC; } .rs-header-left { display: flex; align-items: center; gap: 1rem; min-width: 0; } .rs-photo { width: 66px; height: 84px; border-radius: 8px; object-fit: cover; object-position: center 10%; background: #FFFFFF; border: 2px solid rgba(255, 255, 255, 0.85); flex-shrink: 0; } .rs-name { margin: 0; font-family: \'Bricolage Grotesque\', system-ui, -apple-system, \'Segoe UI\', sans-serif; font-size: 1.75rem; font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; color: #FFFFFF; } .rs-role { margin: 0.22rem 0 0; font-size: 0.9rem; font-weight: 600; color: #93C5FD; } .rs-location { margin: 0.28rem 0 0; font-size: 0.76rem; color: #CBD5E1; } .rs-contacts { display: flex; flex-direction: column; align-items: flex-end; gap: 0.22rem; font-size: 0.74rem; color: #E2E8F0; text-align: right; flex-shrink: 0; } .rs-contacts a { color: #E2E8F0; text-decoration: none; border-bottom: 1px dotted rgba(147, 197, 253, 0.55); white-space: nowrap; } .rs-contacts a:hover { color: #FFFFFF; border-bottom-color: #93C5FD; } .rs-summary-band { padding: 0.78rem 1.7rem; background: #EEF4FD; border-bottom: 1px solid #D6E0EE; color: #1E3250; font-size: 0.79rem; line-height: 1.5; } .rs-summary-band strong { color: #0B1B34; } .rs-body { display: grid; grid-template-columns: 1fr; gap: 0; } @media (min-width: 680px) { .rs-body { grid-template-columns: minmax(0, 1.68fr) minmax(0, 1fr); } } .rs-main { padding: 1.15rem 1.4rem 1.4rem 1.7rem; } .rs-side { padding: 1.15rem 1.5rem 1.4rem 1.25rem; background: #F6F8FC; border-left: 1px solid #E2E8F2; } .rs-sec + .rs-sec { margin-top: 1.05rem; } .rs-sec-title { margin: 0 0 0.5rem; padding-bottom: 0.25rem; border-bottom: 2px solid #1D4ED8; display: inline-block; font-family: \'Bricolage Grotesque\', system-ui, -apple-system, \'Segoe UI\', sans-serif; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #0B1B34; } .rs-sec-head-line { border-bottom: 1px solid #D6E0EE; margin-bottom: 0.6rem; } .rs-sec-head-line .rs-sec-title { margin-bottom: -1px; } .rs-item + .rs-item { margin-top: 0.72rem; padding-top: 0.62rem; border-top: 1px dashed #DCE4F0; } .rs-item-top { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; } .rs-item-title { margin: 0; font-weight: 700; font-size: 0.85rem; color: #0B1B34; line-height: 1.25; } .rs-item-links { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.7rem; font-weight: 600; white-space: nowrap; } .rs-item-links a { color: #1D4ED8; text-decoration: none; } .rs-item-links a:hover { text-decoration: underline; } .rs-item-sub { margin: 0.14rem 0 0.25rem; font-size: 0.74rem; font-weight: 600; color: #3D5575; } .rs-tech { display: flex; flex-wrap: wrap; gap: 0.26rem; margin: 0.24rem 0 0.28rem; } .rs-tech span { padding: 0.08rem 0.42rem; border-radius: 4px; background: #EBF2FC; border: 1px solid #C9DCF8; color: #1E40AF; font-size: 0.66rem; font-weight: 600; line-height: 1.35; } .rs-list { margin: 0.2rem 0 0; padding-left: 1rem; list-style: disc; color: #243854; font-size: 0.77rem; line-height: 1.44; } .rs-list li + li { margin-top: 0.18rem; } .rs-edu-degree { margin: 0; font-weight: 700; font-size: 0.84rem; color: #0B1B34; } .rs-edu-school { margin: 0.12rem 0 0; font-size: 0.77rem; color: #243854; font-weight: 500; } .rs-edu-meta { margin: 0.1rem 0 0; font-size: 0.73rem; color: #4D6280; } .rs-badges { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: 0.42rem; } .rs-badge { padding: 0.14rem 0.48rem; border-radius: 999px; background: #1D4ED8; color: #FFFFFF; font-size: 0.67rem; font-weight: 700; letter-spacing: 0.01em; } .rs-badge.amber { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; } .rs-skill-group + .rs-skill-group { margin-top: 0.48rem; } .rs-skill-label { margin: 0 0 0.12rem; font-size: 0.69rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #1D4ED8; } .rs-skill-items { margin: 0; font-size: 0.74rem; color: #243854; line-height: 1.42; } .rs-side-list { margin: 0; padding: 0; list-style: none; font-size: 0.74rem; color: #243854; } .rs-side-list li { position: relative; padding-left: 0.85rem; line-height: 1.42; } .rs-side-list li::before { content: \'\'; position: absolute; left: 0; top: 0.48em; width: 5px; height: 5px; border-radius: 1.5px; background: #D97706; } .rs-side-list li + li { margin-top: 0.28rem; } @media (max-width: 679px) { .rs-header { flex-direction: column; align-items: flex-start; } .rs-contacts { align-items: flex-start; text-align: left; } .rs-side { border-left: none; border-top: 1px solid #E2E8F2; } }';
    var docHtml = '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
      '<meta charset="UTF-8" />\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '<title>Harish Balaji — Resume</title>\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
      '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />\n' +
      '<style>' + exportCss + '</style>\n</head>\n<body>\n' +
      '<div class="resume-sheet">' + resumeSheet.innerHTML + '</div>' +
      '\n</body>\n</html>';

    var blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Harish_Balaji_Resume.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  });
})();
