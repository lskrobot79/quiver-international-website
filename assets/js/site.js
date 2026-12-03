// sticky nav
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('stuck', window.scrollY > 24);
onScroll(); addEventListener('scroll', onScroll, {passive:true});

// mobile menu
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.classList.toggle('on', open);
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => {
  if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.classList.remove('on'); burger.setAttribute('aria-expanded','false'); }
});

// contact form: posts to the AnchorCRM quiver-contact-form function, which emails
// the Quiver admin inbox. Without JavaScript the form posts normally and the
// function redirects back with ?sent=1 (or ?sent=0 if it could not send).
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const noteStyle = 'font-family:var(--display);font-size:1.2rem;color:var(--ink)';
  const showThanks = () => {
    const note = document.createElement('p');
    note.textContent = 'Thank you. Your message has been sent, and we will be in touch.';
    note.style.cssText = noteStyle;
    contactForm.replaceWith(note);
  };
  const showFailure = (message) => {
    let note = document.getElementById('contact-error');
    if (!note) {
      note = document.createElement('p');
      note.id = 'contact-error';
      note.setAttribute('role', 'alert');
      note.style.cssText = noteStyle;
      contactForm.append(note);
    }
    note.textContent = '';
    note.append((message || 'We could not send your message.') + ' Please email us at ');
    const link = document.createElement('a');
    link.href = 'mailto:Admin@quiverinternational.org';
    link.textContent = 'Admin@quiverinternational.org';
    note.append(link, '.');
  };

  const sent = new URLSearchParams(location.search).get('sent');
  if (sent === '1') showThanks();
  else if (sent === '0') showFailure();

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = contactForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm))),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.ok) { showThanks(); return; }
      showFailure(response.status === 400 ? result.error : '');
    } catch (error) {
      showFailure();
    }
    button.disabled = false;
  });
}

// scroll reveals
const io = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach((el,i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
