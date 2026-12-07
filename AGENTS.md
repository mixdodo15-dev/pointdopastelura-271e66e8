# Architecture rules
- Product option configuration uses the existing products.options_config field and shared productOptions helpers; admin editing and site selection use focused components without changing PDV flows.
- AI menu recommendations run in the `recomendar-produtos` edge function via Lovable AI Gateway (Responses, shared helpers in supabase/functions/_shared); the client sends the visible menu and the function only returns IDs from it, so suggestions never point to hidden products.
- Menu product cards use MenuProductImage for shared responsive thumbnail dimensions; weekly promotions keep their own full-width images to preserve the distinct featured-card layout.
- Site product images may use a product-ID-specific CDN asset fallback in useProducts when no image is registered; a registered image always takes priority so admin photo changes remain effective.
- Pure-black text that must stay readable in dark mode uses the `ink` token (text-ink) defined in index.css and tailwind.config.ts, never hardcoded black utilities.
- Category tabs scroll only their horizontal container; category navigation aligns the selected section below the measured sticky menu after scrolling and layout animations settle, so tab centering cannot override page navigation.
