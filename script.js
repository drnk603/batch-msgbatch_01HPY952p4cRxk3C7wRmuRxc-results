(function() {
  'use strict';

  if (window.__appInit) return;
  window.__appInit = true;

  const REGEX = {
    email: /^[^s@]+@[^s@]+.[^s@]+$/,
    phone: /^[+ds-()]{10,20}$/,
    name: /^[a-zA-ZÀ-ÿs-']{2,50}$/
  };

  const state = {
    burgerOpen: false,
    scrollY: 0
  };

  function debounce(fn, delay) {
    let timer;
    return function() {
      const args = arguments;
      const ctx = this;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(ctx, args), delay);
    };
  }

  function throttle(fn, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const ctx = this;
      if (!inThrottle) {
        fn.apply(ctx, args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  }

  function initBurgerMenu() {
    const toggler = document.querySelector('.navbar-toggler, .c-nav__toggle');
    const nav = document.querySelector('.navbar-collapse, .c-nav');
    const body = document.body;

    if (!toggler || !nav) return;

    function openMenu() {
      state.burgerOpen = true;
      nav.classList.add('show', 'is-open');
      toggler.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function closeMenu() {
      state.burgerOpen = false;
      nav.classList.remove('show', 'is-open');
      toggler.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function toggleMenu() {
      if (state.burgerOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggler.addEventListener('click', (e) => {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.burgerOpen) {
        closeMenu();
      }
    });

    document.addEventListener('click', (e) => {
      if (state.burgerOpen && !nav.contains(e.target) && !toggler.contains(e.target)) {
        closeMenu();
      }
    });

    const navLinks = nav.querySelectorAll('.nav-link, .c-nav__link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 1024) {
          closeMenu();
        }
      });
    });

    const resizeHandler = debounce(() => {
      if (window.innerWidth >= 1024 && state.burgerOpen) {
        closeMenu();
      }
    }, 200);

    window.addEventListener('resize', resizeHandler);
  }

  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      let target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (target && target.tagName === 'A') {
        const href = target.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#' && href !== '#!') {
          const id = href.substring(1);
          const section = document.getElementById(id);
          if (section) {
            e.preventDefault();
            const header = document.querySelector('.l-header');
            const offset = header ? header.offsetHeight : 80;
            const targetPos = section.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({
              top: targetPos,
              behavior: 'smooth'
            });
            if (history.pushState) {
              history.pushState(null, null, href);
            }
          }
        }
      }
    });
  }

  function initScrollSpy() {
    const sections = document.querySelectorAll('section[id], div[id]');
    const navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    if (sections.length === 0 || navLinks.length === 0) return;

    const handleScroll = throttle(() => {
      const scrollPos = window.pageYOffset + 120;

      sections.forEach(section => {
        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < bottom) {
          navLinks.forEach(link => {
            link.classList.remove('is-active', 'active');
            link.removeAttribute('aria-current');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('is-active', 'active');
              link.setAttribute('aria-current', 'page');
            }
          });
        }
      });
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  function initActiveMenu() {
    const path = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    navLinks.forEach(link => {
      const linkPath = link.getAttribute('href');
      if (linkPath && (
        linkPath === path ||
        (linkPath === '/' && (path === '/' || path === '/index.html')) ||
        (linkPath === '/index.html' && (path === '/' || path === '/index.html'))
      )) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function notify(message, type) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px;';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'alert alert-' + (type || 'info') + ' alert-dismissible fade show';
    toast.setAttribute('role', 'alert');
    toast.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';
    container.appendChild(toast);

    const closeBtn = toast.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => {
          if (toast.parentElement) {
            toast.parentElement.removeChild(toast);
          }
        }, 150);
      });
    }

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentElement) {
          toast.parentElement.removeChild(toast);
        }
      }, 150);
    }, 5000);
  }

  function validateField(field) {
    const type = field.type;
    const value = field.value.trim();
    const name = field.name;

    if (field.hasAttribute('required') && !value) {
      return 'Dit veld is verplicht';
    }

    if (type === 'email' && value && !REGEX.email.test(value)) {
      return 'Voer een geldig e-mailadres in';
    }

    if (type === 'tel' && value && !REGEX.phone.test(value)) {
      return 'Voer een geldig telefoonnummer in';
    }

    if ((name === 'firstName' || name === 'lastName') && value && !REGEX.name.test(value)) {
      return 'Voer een geldige naam in';
    }

    if (field.tagName === 'TEXTAREA' && value && value.length < 10) {
      return 'Voer minimaal 10 tekens in';
    }

    if (type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
      return 'U moet akkoord gaan met de voorwaarden';
    }

    return null;
  }

  function showFieldError(field, message) {
    field.classList.add('is-invalid');
    let errorEl = field.parentElement.querySelector('.invalid-feedback, .c-form__error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'invalid-feedback c-form__error is-visible';
      field.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }

  function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorEl = field.parentElement.querySelector('.invalid-feedback, .c-form__error');
    if (errorEl) {
      errorEl.style.display = 'none';
      errorEl.textContent = '';
    }
  }

  function initContactForm() {
    const form = document.querySelector('.c-form, form:not(#pollForm)');
    if (!form || form.id === 'pollForm') return;

    const fields = form.querySelectorAll('input[required], textarea[required], input[type="email"], input[type="tel"]');

    fields.forEach(field => {
      field.addEventListener('blur', () => {
        const error = validateField(field);
        if (error) {
          showFieldError(field, error);
        } else {
          clearFieldError(field);
        }
      });

      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) {
          const error = validateField(field);
          if (!error) {
            clearFieldError(field);
          }
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      fields.forEach(field => {
        const error = validateField(field);
        if (error) {
          showFieldError(field, error);
          isValid = false;
        } else {
          clearFieldError(field);
        }
      });

      if (!isValid) {
        notify('Controleer de ingevoerde gegevens', 'danger');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';

        setTimeout(() => {
          notify('Bedankt! Uw bericht is verzonden.', 'success');
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          form.reset();
          fields.forEach(field => clearFieldError(field));

          setTimeout(() => {
            window.location.href = 'thank_you.html';
          }, 1500);
        }, 1500);
      }
    });
  }

  function initPollForm() {
    const pollForm = document.getElementById('pollForm');
    if (!pollForm) return;

    pollForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const selected = pollForm.querySelector('input[name="pollQuestion"]:checked');
      if (!selected) {
        notify('Selecteer een optie', 'warning');
        return;
      }

      const results = {
        option1: 35,
        option2: 28,
        option3: 22,
        option4: 15
      };

      const selectedId = selected.id;
      results[selectedId] += 1;

      const total = Object.values(results).reduce((sum, val) => sum + val, 0);

      Object.keys(results).forEach(key => {
        const percentage = Math.round((results[key] / total) * 100);
        const bar = document.getElementById('bar' + key.slice(-1));
        if (bar) {
          bar.style.width = percentage + '%';
          bar.textContent = percentage + '%';
          bar.setAttribute('aria-valuenow', percentage);
        }
      });

      pollForm.style.display = 'none';
      const resultsDiv = document.getElementById('pollResults');
      if (resultsDiv) {
        resultsDiv.style.display = 'block';
      }

      notify('Bedankt voor uw stem!', 'success');
    });
  }

  function initCookieConsent() {
    const cookieConsent = document.getElementById('cookieConsent');
    if (!cookieConsent) return;

    const accepted = localStorage.getItem('cookieConsent');
    if (accepted) {
      cookieConsent.style.display = 'none';
      return;
    }

    cookieConsent.style.display = 'block';

    const acceptBtn = document.getElementById('acceptCookies');
    const declineBtn = document.getElementById('declineCookies');

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        localStorage.setItem('cookieConsent', 'accepted');
        cookieConsent.style.display = 'none';
        notify('Cookie-instellingen opgeslagen', 'success');
      });
    }

    if (declineBtn) {
      declineBtn.addEventListener('click', () => {
        localStorage.setItem('cookieConsent', 'declined');
        cookieConsent.style.display = 'none';
        notify('Cookie-instellingen opgeslagen', 'info');
      });
    }
  }

  function initScrollToTop() {
    let scrollBtn = document.getElementById('scrollToTop');
    
    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.id = 'scrollToTop';
      scrollBtn.className = 'btn btn-primary';
      scrollBtn.innerHTML = '↑';
      scrollBtn.setAttribute('aria-label', 'Scroll naar boven');
      scrollBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:999;width:48px;height:48px;border-radius:50%;display:none;';
      document.body.appendChild(scrollBtn);
    }

    const handleScroll = throttle(() => {
      if (window.pageYOffset > 300) {
        scrollBtn.style.display = 'flex';
      } else {
        scrollBtn.style.display = 'none';
      }
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });

    scrollBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (!img.hasAttribute('loading') && !img.classList.contains('c-logo__img')) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function() {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect fill="#e9ecef" width="400" height="300"/><text x="50%" y="50%" text-anchor="middle" fill="#6c757d" font-size="18" font-family="sans-serif">Image not available</text></svg>';
        const encoded = 'data:image/svg+xml;base64,' + btoa(svg);
        this.src = encoded;
      });
    });
  }

  function initAccordions() {
    const accordionButtons = document.querySelectorAll('.accordion-button');
    accordionButtons.forEach(button => {
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', !expanded);
        
        if (!expanded) {
          button.classList.remove('collapsed');
        } else {
          button.classList.add('collapsed');
        }
      });
    });
  }

  function initCountUp() {
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    const animateCount = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = target;
          clearInterval(interval);
        } else {
          el.textContent = Math.floor(current);
        }
      }, 16);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
          entry.target.classList.add('counted');
          animateCount(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  function initModalBackdrop() {
    const modals = document.querySelectorAll('[data-modal]');
    modals.forEach(modal => {
      const trigger = document.querySelector('[data-modal-trigger="' + modal.id + '"]');
      if (trigger) {
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          modal.classList.add('show');
          document.body.classList.add('u-no-scroll');
          
          let backdrop = document.getElementById('modal-backdrop');
          if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'modal-backdrop';
            backdrop.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:1099;';
            document.body.appendChild(backdrop);
          }
          backdrop.style.display = 'block';

          backdrop.addEventListener('click', () => {
            modal.classList.remove('show');
            backdrop.style.display = 'none';
            document.body.classList.remove('u-no-scroll');
          });
        });

        const closeBtn = modal.querySelector('[data-modal-close]');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
            const backdrop = document.getElementById('modal-backdrop');
            if (backdrop) backdrop.style.display = 'none';
            document.body.classList.remove('u-no-scroll');
          });
        }
      }
    });
  }

  function init() {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initContactForm();
    initPollForm();
    initCookieConsent();
    initScrollToTop();
    initImages();
    initAccordions();
    initCountUp();
    initModalBackdrop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
