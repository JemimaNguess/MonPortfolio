window.JN = window.JN || {};
// Contact : copie de l'e-mail + formulaire (Netlify Forms, repli par e-mail).
(function () {
  const EMAIL = 'jemimaoceanenguessan@gmail.com';

  function initContact() {
    // --- Copier l'adresse ---
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      const label = btn.getAttribute('aria-label');
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.classList.add('is-copied');
          btn.setAttribute('aria-label', 'Adresse copiée !');
          btn.title = 'Adresse copiée !';
          setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.setAttribute('aria-label', label);
            btn.title = '';
          }, 2000);
        } catch {
          window.location.href = `mailto:${btn.dataset.copy}`;
        }
      });
    });

    // --- Formulaire ---
    const form = document.querySelector('.form');
    if (!form) return;
    const status = form.querySelector('.form__status');
    const submit = form.querySelector('.form__submit');

    const mailtoLink = (data) => {
      const subject = encodeURIComponent(`[Portfolio] ${data.get('objet')} — ${data.get('nom')}`);
      const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('nom')} — ${data.get('email')}`);
      return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    };

    const validate = () => {
      let ok = true;
      form.querySelectorAll('[required]').forEach((input) => {
        const valid = input.value.trim() !== '' && input.checkValidity();
        input.closest('.field').classList.toggle('is-invalid', !valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid && ok) { input.focus(); ok = false; }
      });
      return ok;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.classList.remove('is-sent');
      if (!validate()) {
        status.textContent = 'Merci de remplir tous les champs avec une adresse e-mail valide.';
        return;
      }
      const data = new FormData(form);
      submit.disabled = true;
      status.textContent = 'Envoi en cours…';
      try {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString(),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        form.classList.add('is-sent');
        status.textContent = 'Merci ! Votre message est bien parti. Je vous réponds sous 48 heures.';
      } catch {
        status.innerHTML = `L'envoi n'a pas abouti. <a href="${mailtoLink(data)}">Envoyez-le directement par e-mail</a> : votre message est déjà prêt.`;
      } finally {
        submit.disabled = false;
      }
    });

    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field?.classList.contains('is-invalid') && e.target.checkValidity() && e.target.value.trim()) {
        field.classList.remove('is-invalid');
        e.target.setAttribute('aria-invalid', 'false');
      }
    });
  }

  window.JN.initContact = initContact;
})();
