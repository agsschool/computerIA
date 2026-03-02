const procedures = {
  "Blefaroplastia": {
    description:
      "La blefaroplastia rejuvenece la mirada eliminando el exceso de piel o grasa en los párpados, reduciendo la apariencia de cansancio.",
    image: "public/bleferoplastia.jpg",
  },
  "Ginecomastia": {
    description:
      "La ginecomastia reduce el tamaño del pecho en hombres, eliminando el exceso de grasa o tejido glandular para una apariencia más firme.",
    image: "public/ginecomastia.jpg",
  },
  "Lipo de Papada": {
    description:
      "La lipo de papada elimina la grasa bajo el mentón, definiendo el contorno del rostro y mejorando el perfil.",
    image: "public/lipo-papada.jpg",
  },
  "Lipoescultura": {
    description:
      "La lipoescultura moldea el cuerpo removiendo grasa localizada en abdomen, espalda, brazos o piernas.",
    image: "public/lipoescultura.jpg",
  },
  "Otoplastia": {
    description:
      "La otoplastia corrige la forma o posición de las orejas, logrando una apariencia más equilibrada y natural.",
    image: "public/otoplastia.jpg",
  },
};

// modal elements
const modal = document.getElementById("procedure-modal");
const modalTitle = document.getElementById("modal-title");
const modalImage = document.getElementById("modal-image");
const modalDescription = document.getElementById("modal-description");
const modalClose = document.getElementById("modal-close");
const modalBook = document.getElementById("modal-book");

//  "Ver más" buttons stuff
document.querySelectorAll(".card .btn-primary").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault(); 
    const cardTitle = btn.closest(".card").querySelector("h3").innerText;
    const procedure = procedures[cardTitle];

    if (procedure) {
      modalTitle.textContent = cardTitle;
      modalDescription.textContent = procedure.description;
      modalImage.src = procedure.image;
      modal.classList.remove("hidden");
    }
  });
});

// Close modal
modalClose.addEventListener("click", () => {
  modal.classList.add("hidden");
});

// Close when clicking outside modal content
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

// Redirect booking button
modalBook.addEventListener("click", () => {
  window.location.href = "booking.html";
});
