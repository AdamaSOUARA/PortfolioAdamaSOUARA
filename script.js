const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.querySelector(".sr-only").textContent = isOpen ? "Ouvrir le menu" : "Fermer le menu";
  navLinks.classList.toggle("open");
  document.body.classList.toggle("menu-open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("open");
    document.body.classList.remove("menu-open");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

const dialog = document.getElementById("demo-dialog");
const dialogContent = document.getElementById("dialog-content");

function openDialog(markup) {
  dialogContent.innerHTML = markup;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.classList.add("dialog-fallback");
    dialog.setAttribute("open", "");
    document.body.classList.add("dialog-open");
  }
}

function closeDialog() {
  if (dialog.classList.contains("dialog-fallback")) {
    dialog.removeAttribute("open");
    dialog.classList.remove("dialog-fallback");
    document.body.classList.remove("dialog-open");
  } else if (typeof dialog.close === "function") {
    dialog.close();
  }
}

document.querySelectorAll("[data-demo]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    if (link.dataset.demo === "calculator") {
      openDialog(`
        <h2>Calculatrice</h2>
        <p>Projet JavaScript interactif.</p>
        <div class="demo-calculator">
          <input id="calc-display" aria-label="Résultat" value="0" readonly>
          ${["7","8","9","+","4","5","6","-","1","2","3","×","C","0","=","÷"].map(value =>
            `<button type="button" data-value="${value}">${value}</button>`
          ).join("")}
        </div>
      `);
      setupCalculator();
    } else {
      openDialog(`
        <h2>Liste de tâches</h2>
        <p>Ajoutez une tâche, puis cliquez dessus pour la terminer.</p>
        <form class="todo-form">
          <input type="text" aria-label="Nouvelle tâche" placeholder="Ex. Envoyer une candidature" required>
          <button type="submit">Ajouter</button>
        </form>
        <ul class="todo-list">
          <li>Préparer mon portfolio</li>
          <li class="done">Apprendre les bases du HTML</li>
        </ul>
      `);
      setupTodo();
    }
  });
});

document.querySelector(".dialog-close").addEventListener("click", closeDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && dialog.hasAttribute("open")) closeDialog();
});

const contactButton = document.getElementById("open-contact");
const copyEmailButton = document.getElementById("copy-email");
const copyToast = document.getElementById("copy-toast");
const emailAddress = "souaradama08@gmail.com";

contactButton.addEventListener("click", () => {
  openDialog(`
    <h2>Envoyer un message</h2>
    <p>Remplissez ce formulaire. Tous les champs sont obligatoires.</p>
    <form class="contact-form" id="contact-form" novalidate>
      <label for="contact-name">Nom</label>
      <input id="contact-name" name="name" type="text" autocomplete="name" required>
      <label for="contact-email">Adresse e-mail</label>
      <input id="contact-email" name="email" type="email" autocomplete="email" required>
      <label for="contact-message">Message</label>
      <textarea id="contact-message" name="message" required></textarea>
      <p class="form-error" id="contact-error" role="alert"></p>
      <button class="button button-primary" type="submit">Envoyer</button>
    </form>
  `);
  setupContactForm();
});

copyEmailButton.addEventListener("click", async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(emailAddress);
    copied = true;
  } catch {
    if (typeof document.execCommand === "function") {
      const textArea = document.createElement("textarea");
      textArea.value = emailAddress;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      copied = document.execCommand("copy");
      textArea.remove();
    }
  }

  copyToast.textContent = copied ? "Adresse e-mail copiée !" : "Copie impossible : souaradama08@gmail.com";
  copyToast.classList.add("visible");
  window.clearTimeout(copyToast.timeoutId);
  copyToast.timeoutId = window.setTimeout(() => copyToast.classList.remove("visible"), 2200);
});

function setupContactForm() {
  const form = document.getElementById("contact-form");
  const error = document.getElementById("contact-error");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      error.textContent = "Veuillez renseigner tous les champs.";
      return;
    }
    if (!emailPattern.test(email)) {
      error.textContent = "Veuillez saisir une adresse e-mail valide.";
      form.elements.email.focus();
      return;
    }

    dialogContent.innerHTML = `
      <h2>Message prêt à être envoyé</h2>
      <p>Merci ${name} ! Votre application de messagerie va s'ouvrir pour transmettre le message.</p>
    `;

    window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent("Message de " + name)}&body=${encodeURIComponent(message + "\n\nE-mail : " + email)}`;
  });
}

function setupCalculator() {
  const display = document.getElementById("calc-display");
  let expression = "";

  document.querySelectorAll(".demo-calculator button").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.value;
      if (value === "C") {
        expression = "";
        display.value = "0";
      } else if (value === "=") {
        try {
          const safeExpression = expression.replace(/×/g, "*").replace(/÷/g, "/");
          if (!/^[0-9+\-*/. ]+$/.test(safeExpression)) throw new Error();
          expression = String(Function(`"use strict"; return (${safeExpression})`)());
          display.value = expression;
        } catch {
          display.value = "Erreur";
          expression = "";
        }
      } else {
        expression += value;
        display.value = expression;
      }
    });
  });
}

function setupTodo() {
  const form = document.querySelector(".todo-form");
  const input = form.querySelector("input");
  const list = document.querySelector(".todo-list");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const item = document.createElement("li");
    item.textContent = input.value.trim();
    list.appendChild(item);
    input.value = "";
  });

  list.addEventListener("click", (event) => {
    if (event.target.tagName === "LI") event.target.classList.toggle("done");
  });
}
