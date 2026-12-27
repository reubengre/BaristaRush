# Barista Rush pixel art

This guide records the conventions used by the Street Approach renderer and the Phase 3 campaign.

- Keep movement in X/Y. Use the side-on OrthographicCamera, billboard sprites, interpolated camera tracking and a 24-pixel world unit. The renderer disables antialiasing. Canvas elements and map images use pixelated scaling. CanvasTexture sampling uses NearestFilter in both directions with mipmaps disabled. Mirrored frames inherit the same texture settings.
- Use dark espresso outlines (#241B18), contrasting platform tops, warm ivory lettering and gold highlights. Character poses and compression animation follow simulation ticks. Sprite extents are visual only.
- Use the original Street Approach illustration and sprite atlas for Morning Rush. The other stages use four painted district plates, slow camera-relative panning, nearer fittings and procedural masonry. Morning Market uses cream, brick and emerald. Roastery District uses warm copper, espresso and orange gauges. Cold Brew Docks uses slate, teal, mint and harbour chains. Reserve Spire uses deep emerald, gold inlays and a violet dusk skyline.
- Districts.ts owns palette values. Use separate 1672 × 941 district paintings for stage previews and gameplay. Preserve their aspect ratios and pan inside the overscan. The map atlas is 2 by 2, ordered left to right, then top to bottom. Keep map paths, state symbols, selection and text in separate SVG and HTML layers. Locked nodes remain selectable for preview. Route style and text communicate status independently of colour.
- Keep HUD values derived from live state. Hearts, crest and combo are presentation indicators. They do not add health or score multipliers.
