# Metri Zughbi — portfolio v5

## Open / publish
Extract the ZIP and open `index.html` in a browser. Upload the **contents** of this folder, including `images/`, to the root of your GitHub Pages repository. In Settings → Pages select Deploy from a branch → main → / (root). No dependencies or build step.

## Pages and navigation
- `index.html`: homepage, with research → gallery → CV. The portrait portals open the respective dedicated pages through an expanding image transition. Reduced-motion preferences are respected.
- `research.html`: all three research thrusts, retaining the project rows, images and descriptions from v3. Homepage cards link to the matching anchor (`#powder`, `#interfaces`, `#microscopy`). The three old research URLs redirect to these anchors.
- `micrograph-gallery.html`: Metri’s Microstructures, LOM / SEM / TEM, rotating banner, edited/original comparison viewer. The photography link is at the bottom only.
- `photography-gallery.html`: Beyond the microscope, a caption-free masonry gallery with clickable images and optional viewer descriptions.
- `cv.html`: dedicated CV overview and publications; the homepage CV heading opens this page; use View / download full CV for the PDF. Leadership and outreach uses the same row styling as recognition.
- `connect.html`: LinkedIn, Instagram, email, and research group links. The Connect button in every page header opens this page. Edit the four anchors here to update your contact destinations.
- `style.css`: all styling; `site.js`: behavior; `micrographs.js`: the single editable list for all micrographs and both banners.

## Adding micrographs (one list, automatic banners)
1. Save the edited image and unedited original in `images/micrographs/lom/`, `sem/` or `tem/`.
2. Open `micrographs.js` and add a new object to the array, separated from its neighbor by a comma. For example:

```js
{
  "technique": "sem",
  "edited": "images/micrographs/sem/sem-03-edited.jpg",
  "original": "images/micrographs/sem/sem-03-original.jpg",
  "title": "Your micrograph title",
  "caption": "Material, technique, magnification or story",
  "alt": "Accessible description of the image"
}
```

Use lowercase `lom`, `sem` or `tem`. Set `original` to an empty string if unavailable. PNG, JPEG and WebP are supported when paths match. For TIFF, export an unedited PNG for browser viewing. The new image automatically appears in the appropriate section and in both rotating banners, with no HTML changes. The banner crops its thumbnails for consistency; the gallery and expanded viewer show the full image. Originals are requested only when the visitor chooses Show original; they remain publicly accessible via their direct URL on GitHub Pages. The current six image pairs are labeled demo placeholders, not the actual Lehigh micrographs. Replace/remove them and delete the demo note in `micrograph-gallery.html` before publishing.

## Adding photographs
Upload an image to `images/`, then add this block inside `<div class="photo-masonry">` in `photography-gallery.html`:

```html
<article class="collection-card photo-tile">
  <a class="gallery-image-link" href="images/photo-05.jpg" data-lightbox>
    <img src="images/photo-05.jpg" alt="Describe the photograph" loading="lazy">
  </a>
</article>
```

Use the image's actual filename/extension in both places. There are no visible captions on the masonry page; optional `data-title="Title"` and `data-caption="Description"` on the link display only inside the viewer. The layout adjusts to the images' aspect ratios and viewport. Remove the photo demo note once your images are in place.

## Replace existing images
Overwrite a same-named JPEG in `images/` with your own JPEG, or edit the corresponding HTML path when changing extensions. For micrographs, use the registry above. Replace `portrait.webp` with a WebP of the same aspect ratio. Update alt text and descriptions as appropriate. Research and publication placeholders are not experimental data or actual graphical abstracts.

| Filename | Where used |
|---|---|
| `research-powder.jpg`, `research-interfaces.jpg`, `research-microscopy.jpg` | Homepage cards and research thrust headers |
| `powder-*.jpg`, `interfaces-*.jpg`, `microscopy-*.jpg` | Research projects |
| `publication-2025.jpg`, `publication-2024.jpg` | CV graphical abstracts |
| `photo-01.jpg` through `photo-04.jpg` | Photography masonry gallery |

Replace `CV.pdf` whenever updated. **Review or redact the personal phone number and email in the supplied CV before public deployment.** Review the research draft descriptions and only upload images you have permission to share. The gallery images are still placeholders because the Lehigh gallery could not be imported in v3. No site has been deployed from this package.
