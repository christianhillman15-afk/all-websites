# Stone &amp; Steel Construction — Website

A modern, high-end marketing site for **Stone &amp; Steel Construction**, a family-run
concrete and site-work company serving the Greater Philadelphia area since 1994.

**Live tagline:** *Build to last. Broken to build. — The ultimate standard in concrete craftsmanship.*

## Highlights

- **Buttery smooth scrolling** via [Lenis](https://github.com/studio-freight/lenis) with
  momentum, plus scroll-linked animations (parallax hero, reveal-on-scroll, animated
  process timeline, counting stats) powered by [GSAP ScrollTrigger](https://gsap.com/scrolltrigger/).
- **Premium industrial design system** — restrained charcoal / concrete palette with a molten-steel
  amber accent, Archivo + Inter typography, generous whitespace, hairline detailing.
- **Fully responsive** with an animated full-screen mobile menu.
- **Accessible & resilient** — respects `prefers-reduced-motion`, works without JavaScript
  (progressive enhancement), and images degrade gracefully if they fail to load.
- **SEO ready** — semantic HTML, Open Graph tags, and `LocalBusiness` / `GeneralContractor`
  structured data (JSON-LD).

## Structure

```
index.html            Markup for every section
assets/
  css/main.css        Design system + all styles
  js/main.js          Smooth scroll + scroll animations + interactions
  favicon.svg         Monogram favicon
```

Sections: Hero → Marquee → About/Stats → Services → Process → Recent Work →
Why Us → Testimonial → Service Area → Contact → Footer.

## Running locally

No build step. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Customizing before launch

A few placeholders are intentionally left for the owner to fill in with real content:

1. **Contact form** — set the `<form action="…">` in `index.html` to your form handler
   (e.g. a [Formspree](https://formspree.io) endpoint). Until then, the form falls back to
   opening a pre-filled email to `snsconstruction1994@gmail.com`.
2. **Testimonial** — replace the placeholder quote (marked with a `TODO` comment) with a real,
   verified customer review.
3. **Photography** — the site currently uses licensed stock imagery from Unsplash. Swap in real
   project photos by replacing the `src` URLs in `index.html` for the hero, service cards, and gallery.
4. **Stats** — the numbers in the "Who We Are" section (`data-count` attributes) are reasonable
   placeholders; update them to reflect the business.

## Contact (as published on the site)

- Phone: (267) 836-2608
- Email: snsconstruction1994@gmail.com
- Address: 1510 Walnut St, Lansdale, PA 19446
- Hours: Mon–Fri, 7:00am – 5:00pm
- License: PA217500

## Third-party libraries (CDN)

- GSAP 3.12.5 + ScrollTrigger
- Lenis 1.0.42
- Google Fonts: Archivo, Inter
