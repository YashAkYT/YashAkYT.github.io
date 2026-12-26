(() => {
  "use strict";

  const slides = [
    {
      src: "ai-pdf-filler-2.webp",
      alt: "AI PDF Filler editor with editable fields and a live document preview",
      label: "Editor and live preview"
    },
    {
      src: "ai-pdf-filler-1.webp",
      alt: "AI PDF Filler start page with an HTML template upload area and AI prompt",
      label: "Start page"
    }
  ];

  const carousel = document.querySelector('[data-carousel="ai-pdf"]');
  const dialog = document.getElementById("preview-dialog");
  if (!dialog) return;

  const dialogImage = document.getElementById("preview-dialog-image");
  const dialogCaption = document.getElementById("preview-dialog-caption");
  const dialogStage = document.querySelector(".preview-dialog-stage");
  const dialogPrevious = document.getElementById("preview-dialog-previous");
  const dialogNext = document.getElementById("preview-dialog-next");
  const carouselImage = carousel?.querySelector("[data-carousel-image]");
  const carouselCount = carousel?.querySelector("[data-carousel-count]");
  const carouselExpand = carousel?.querySelector(".expand-preview");
  let currentSlide = 0;
  let activeCarousel = null;
  let activeTitle = "Project preview";

  function normalizeIndex(index) {
    return (index + slides.length) % slides.length;
  }

  function setCarouselSlide(index) {
    if (!carouselImage) return;
    currentSlide = normalizeIndex(index);
    const slide = slides[currentSlide];
    carouselImage.src = slide.src;
    carouselImage.alt = slide.alt;
    carousel.dataset.activeIndex = String(currentSlide);
    if (carouselCount) carouselCount.textContent = `${currentSlide + 1} / ${slides.length}`;
    if (carouselExpand) carouselExpand.setAttribute("aria-label", `Expand AI PDF Filler ${slide.label.toLowerCase()} screenshot`);
  }

  function showDialogSlide(index) {
    setCarouselSlide(index);
    const slide = slides[currentSlide];
    dialogImage.src = slide.src;
    dialogImage.alt = slide.alt;
    dialogCaption.textContent = `${activeTitle} — ${slide.label}`;
  }

  function openPreview(button) {
    const visual = button.closest(".image-visual");
    const image = visual?.querySelector("img");
    if (!image) return;

    activeCarousel = visual?.closest("[data-carousel]") || null;
    activeTitle = button.dataset.previewTitle || "Project preview";
    dialogStage.classList.toggle("has-navigation", Boolean(activeCarousel));
    dialogPrevious.hidden = !activeCarousel;
    dialogNext.hidden = !activeCarousel;

    if (activeCarousel) {
      showDialogSlide(Number(activeCarousel.dataset.activeIndex || currentSlide));
    } else {
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      dialogCaption.textContent = activeTitle;
    }

    if (typeof dialog.showModal === "function") dialog.showModal();
  }

  document.addEventListener("click", event => {
    const stepButton = event.target.closest("[data-carousel-step]");
    if (stepButton && carousel?.contains(stepButton)) {
      setCarouselSlide(currentSlide + Number(stepButton.dataset.carouselStep));
      return;
    }

    const expandButton = event.target.closest(".expand-preview");
    if (expandButton) openPreview(expandButton);
  });

  dialogPrevious.addEventListener("click", () => {
    if (activeCarousel) showDialogSlide(currentSlide - 1);
  });
  dialogNext.addEventListener("click", () => {
    if (activeCarousel) showDialogSlide(currentSlide + 1);
  });
  document.getElementById("preview-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    activeCarousel = null;
    dialogStage.classList.remove("has-navigation");
    dialogPrevious.hidden = true;
    dialogNext.hidden = true;
  });
})();
