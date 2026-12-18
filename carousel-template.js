/**
 * Blank WCAG-compliant, course-redesignable carousel.
 * @param {HTMLElement} container
 * @param {Object} config
 */
export function mountAccessibleCarousel(container, config) {
  const {
    label = "Course Carousel",
    slides = [],
    theme = {}
  } = config;

  let index = 0;
  let showAll = false;

  container.innerHTML = `
    <section
      class="a11y-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="${escapeAttr(label)}"
    >
      <div class="a11y-carousel__header">
        <h3 class="a11y-carousel__title">${escapeHtml(label)}</h3>
        <div class="a11y-carousel__controls">
          <button type="button" class="a11y-carousel__btn" data-nav="prev" aria-label="Previous slide">Previous</button>
          <button type="button" class="a11y-carousel__btn" data-nav="next" aria-label="Next slide">Next</button>
          <button type="button" class="a11y-carousel__btn" data-action="toggle-all" aria-pressed="false">Show all</button>
        </div>
      </div>

      <p class="a11y-carousel__live sr-only" aria-live="polite"></p>
      <div class="a11y-carousel__viewport"></div>

      <div class="a11y-carousel__footer">
        <div class="a11y-carousel__dots" role="group" aria-label="Slide selection"></div>
        <span class="a11y-carousel__counter" aria-hidden="true"></span>
      </div>
    </section>
  `;

  const root = container.querySelector(".a11y-carousel");
  Object.entries(theme).forEach(([token, value]) => {
    root.style.setProperty(token, value);
  });

  const viewport = root.querySelector(".a11y-carousel__viewport");
  const dotsEl = root.querySelector(".a11y-carousel__dots");
  const counterEl = root.querySelector(".a11y-carousel__counter");
  const liveEl = root.querySelector(".a11y-carousel__live");
  const prevBtn = root.querySelector('[data-nav="prev"]');
  const nextBtn = root.querySelector('[data-nav="next"]');
  const toggleAllBtn = root.querySelector('[data-action="toggle-all"]');

  function renderSlide(slide, position, total) {
    const mediaHtml = slide.image?.src
      ? `
        <figure class="a11y-carousel__media">
          <img
            src="${escapeAttr(slide.image.src)}"
            alt="${escapeAttr(slide.image.alt || "")}"
            ${slide.image.alt ? "" : 'aria-hidden="true"'}
          />
          ${slide.image.caption ? `<figcaption>${escapeHtml(slide.image.caption)}</figcaption>` : ""}
        </figure>
      `
      : "";

    const ctaHtml = slide.cta?.href && slide.cta?.label
      ? `<p style="margin:0.75rem 0 0;"><a class="a11y-carousel__btn" href="${escapeAttr(slide.cta.href)}">${escapeHtml(slide.cta.label)}</a></p>`
      : "";

    return `
      <article class="a11y-carousel__slide" aria-label="Slide ${position} of ${total}">
        <h4 style="margin:0 0 0.4rem;">${escapeHtml(slide.heading || `Slide ${position}`)}</h4>
        ${mediaHtml}
        <p style="margin:0;">${escapeHtml(slide.body || "")}</p>
        ${ctaHtml}
      </article>
    `;
  }

  function render() {
    if (!slides.length) {
      viewport.innerHTML = `<p class="a11y-carousel__slide">No slides configured yet.</p>`;
      return;
    }

    toggleAllBtn.setAttribute("aria-pressed", String(showAll));
    prevBtn.disabled = showAll || slides.length <= 1;
    nextBtn.disabled = showAll || slides.length <= 1;

    if (showAll) {
      viewport.innerHTML = `
        <div class="a11y-carousel__list">
          ${slides.map((s, i) => renderSlide(s, i + 1, slides.length)).join("")}
        </div>
      `;
      dotsEl.innerHTML = "";
      counterEl.textContent = `All ${slides.length} slides`;
      liveEl.textContent = `Showing all ${slides.length} slides.`;
      return;
    }

    const current = slides[index];
    viewport.innerHTML = renderSlide(current, index + 1, slides.length);
    counterEl.textContent = `${index + 1} / ${slides.length}`;
    liveEl.textContent = `Slide ${index + 1} of ${slides.length}: ${current.heading || ""}`;

    dotsEl.innerHTML = slides
      .map((s, i) => {
        const active = i === index;
        return `
          <button
            type="button"
            class="a11y-carousel__dot"
            data-slide="${i}"
            aria-label="Go to slide ${i + 1}${s.heading ? `: ${escapeAttr(s.heading)}` : ""}"
            aria-current="${active ? "true" : "false"}"
          >${i + 1}</button>
        `;
      })
      .join("");

    dotsEl.querySelectorAll("[data-slide]").forEach((dot) => {
      dot.addEventListener("click", () => {
        index = Number(dot.dataset.slide);
        render();
      });
    });
  }

  prevBtn.addEventListener("click", () => {
    index = (index - 1 + slides.length) % slides.length;
    render();
  });

  nextBtn.addEventListener("click", () => {
    index = (index + 1) % slides.length;
    render();
  });

  toggleAllBtn.addEventListener("click", () => {
    showAll = !showAll;
    render();
  });

  render();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}
