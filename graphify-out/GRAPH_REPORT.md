# Graph Report - .  (2026-09-02)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1169 nodes · 1602 edges · 122 communities (86 shown, 36 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.51)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `86663963`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ShadcnInstaller
- gray
- BM25
- color
- search
- button
- slide_search_core.py
- spacing
- TestTailwindConfigGenerator
- html-token-validator.py
- dependencies
- animations.js
- BM25
- design_system.py
- generate-slide.py
- main
- TailwindConfigGenerator
- fetch-background.py
- test_design_system_mode.py
- DesignSystemGenerator
- icon/generate.py
- fontSize
- extract-colors.cjs
- validate-asset.cjs
- validate-tokens.cjs
- inject-brand-context.cjs
- embed-tokens.cjs
- duration
- test_tailwind_config_gen.py
- _resolve_color_mode
- AdminEventsClient.jsx
- logo/generate.py
- generate-tokens.cjs
- ._base_config
- .generate
- events/route.js
- sync-brand-to-tokens.cjs
- _run
- app/layout.jsx
- radius
- .generate_config_string
- format_ascii_box
- instagram.js
- _filter_anti_patterns_for_mode
- compilerOptions
- dates.js
- sm
- messages/page.jsx
- whats-happening/page.jsx
- auth.js
- email.js
- invoice.js
- lg
- bookings/page.jsx
- verify-payment/route.js
- AccountClient.jsx
- NavAuth.jsx
- SpaceExplorer.jsx
- xl
- md
- default
- validate_data.py
- booking/route.js
- contact/route.js
- [id]/page.jsx
- account/page.jsx
- [slug]/page.jsx
- faqs/page.jsx
- host/page.jsx
- HomePage
- EventsExplorer.jsx
- test_sync_brand_to_tokens.py
- main
- .test_full_configuration_javascript
- reservations/page.jsx
- admin/layout.jsx
- admin/page.jsx
- bookings/route.js
- image/route.js
- messages/route.js
- after-sign-in/route.js
- booking/layout.jsx
- not-found.jsx
- about/page.jsx
- contact/page.jsx
- privacy/page.jsx
- refund-policy/page.jsx
- terms/page.jsx
- SiteHeader.jsx
- client.js
- middleware.js
- .test_add_color_palette
- .test_add_plugins_no_duplicates
- .test_recommend_plugins
- .test_recommend_plugins_nextjs
- .test_validate_config_no_content
- .test_init_javascript
- .test_write_config_invalid_path
- .test_add_colors
- next.config.mjs

## God Nodes (most connected - your core abstractions)
1. `TailwindConfigGenerator` - 58 edges
2. `TestTailwindConfigGenerator` - 35 edges
3. `ShadcnInstaller` - 34 edges
4. `DesignSystemGenerator` - 29 edges
5. `TestShadcnInstaller` - 26 edges
6. `color` - 15 edges
7. `search()` - 15 edges
8. `init()` - 15 edges
9. `search_with_context()` - 12 edges
10. `gray` - 12 edges

## Surprising Connections (you probably didn't know these)
- `TestDomainDetection` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py
- `TestPersistence` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py
- `TestReasoningMatch` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py
- `TestSearchDomains` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py
- `TestTokenizer` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py

## Import Cycles
- None detected.

## Communities (122 total, 36 thin omitted)

### Community 0 - "ShadcnInstaller"
Cohesion: 0.05
Nodes (33): main(), Path, Add all available shadcn/ui components.          Args:             overwrite: If, Handle shadcn/ui component installation., List installed components.          Returns:             Tuple of (success, mess, Initialize installer.          Args:             project_root: Project root dire, Check if shadcn is initialized in project.          Returns:             True if, Get list of already installed components.          Returns:             List of (+25 more)

### Community 1 - "gray"
Cohesion: 0.05
Nodes (53): $type, $value, $type, $value, $type, $value, $type, $value (+45 more)

### Community 2 - "BM25"
Cohesion: 0.07
Nodes (42): BM25, detect_domain(), get_cip_brief(), _load_csv(), Load CSV and return list of dicts, Core search function using BM25, Auto-detect the most relevant domain from query, Main search function with auto-domain detection (+34 more)

### Community 3 - "color"
Cohesion: 0.04
Nodes (48): $type, $value, background, destructive, destructive-foreground, foreground, muted, muted-foreground (+40 more)

### Community 4 - "search"
Cohesion: 0.07
Nodes (28): BM25, detect_domain(), _domain_keywords(), _get_bm25(), _load_csv(), _load_product_keywords(), _normalize(), Apply synonym substitution before tokenizing. (+20 more)

### Community 5 - "button"
Cohesion: 0.06
Nodes (45): $type, $value, $type, $value, bg, fg, font-size, hover-bg (+37 more)

### Community 6 - "slide_search_core.py"
Cohesion: 0.09
Nodes (36): format_context(), format_result(), main(), Format a single search result for display, Format contextual recommendations for display., BM25, calculate_pattern_break(), detect_domain() (+28 more)

### Community 7 - "spacing"
Cohesion: 0.06
Nodes (34): $type, $value, $type, $value, $type, $value, $type, $value (+26 more)

### Community 8 - "TestTailwindConfigGenerator"
Cohesion: 0.07
Nodes (15): Test adding custom fonts., Test adding custom spacing., Test adding custom breakpoints., Test TailwindConfigGenerator class., Test initialization with default settings., Test generating JavaScript configuration., Test generating config with custom colors., Test generating config with plugins. (+7 more)

### Community 9 - "html-token-validator.py"
Cohesion: 0.14
Nodes (24): get_context(), is_allowed_exception(), is_allowed_rgba(), is_inside_block(), load_css_variables(), main(), print_result(), print_summary() (+16 more)

### Community 10 - "dependencies"
Cohesion: 0.07
Nodes (27): @aws-sdk/client-ses, @clerk/nextjs, gsap, lenis, next, dependencies, @aws-sdk/client-ses, @clerk/nextjs (+19 more)

### Community 11 - "animations.js"
Cohesion: 0.13
Nodes (24): Recommends(), buildGridMask(), disable(), dissolveVars(), enable(), init(), initCommunityReel(), initConfigSelector() (+16 more)

### Community 12 - "BM25"
Cohesion: 0.12
Nodes (19): BM25, detect_domain(), _load_csv(), Load CSV and return list of dicts, Core search function using BM25, Auto-detect the most relevant domain from query, Main search function with auto-domain detection, Search across all domains and combine results (+11 more)

### Community 13 - "design_system.py"
Cohesion: 0.13
Nodes (19): _detect_page_type(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides(), persist_design_system(), Format a page-specific override file with intelligent AI-generated content. (+11 more)

### Community 14 - "generate-slide.py"
Cohesion: 0.15
Nodes (19): _e(), generate_chart_slide(), generate_cta_slide(), generate_deck(), generate_metrics_slide(), generate_problem_slide(), generate_solution_slide(), generate_testimonial_slide() (+11 more)

### Community 15 - "main"
Cohesion: 0.13
Nodes (8): main(), Add custom font families.          Args:             fonts: Dict of font_type: [, Add custom spacing values.          Args:             spacing: Dict of name: val, Add custom breakpoints.          Args:             breakpoints: Dict of name: wi, Add plugin requirements.          Args:             plugins: List of plugin name, Get plugin recommendations based on configuration.          Returns:, Validate configuration.          Returns:             Tuple of (valid, message), Add custom colors to theme.          Args:             colors: Dict of color_nam

### Community 16 - "TailwindConfigGenerator"
Cohesion: 0.11
Nodes (10): Generate Tailwind CSS configuration files., Add full color palette (50-950 shades) for a base color.          Args:, TailwindConfigGenerator, Test adding colors multiple times., Test generating TypeScript configuration., Test writing configuration to file., Test that written config contains expected content., Test initialization with different frameworks. (+2 more)

### Community 17 - "fetch-background.py"
Cohesion: 0.17
Nodes (17): generate_css_for_background(), get_background_image(), get_curated_images(), get_overlay_css(), get_pexels_search_url(), load_backgrounds_config(), load_brand_colors(), main() (+9 more)

### Community 18 - "test_design_system_mode.py"
Cohesion: 0.18
Nodes (8): _palette_is_dark(), WCAG relative luminance of a #RRGGBB string, or None if unparseable., True when a colors.csv row's Background is a dark surface., Pick the highest-ranked palette matching the resolved mode.      Only the dark c, _relative_luminance(), _select_palette_for_mode(), TestLuminance, TestPaletteSelection

### Community 19 - "DesignSystemGenerator"
Cohesion: 0.17
Nodes (8): DesignSystemGenerator, Generates design system recommendations from aggregated searches., Load reasoning rules from CSV., Find matching reasoning rule for a category., Apply reasoning rules to search results., TestReasoningMatch, The exact reproduction from issue #428., TestEndToEndCoherence

### Community 20 - "icon/generate.py"
Cohesion: 0.20
Nodes (15): apply_color(), apply_viewbox_size(), extract_svgs(), generate_batch(), generate_icon(), generate_sizes(), load_env(), main() (+7 more)

### Community 21 - "fontSize"
Cohesion: 0.12
Nodes (16): $type, $value, $type, $value, $type, $value, $type, $value (+8 more)

### Community 22 - "extract-colors.cjs"
Cohesion: 0.22
Nodes (11): calculateCompliance(), colorDistance(), displayPalette(), extractHexColors(), findNearestBrandColor(), fs, generateImageMagickCommand(), hexToRgb() (+3 more)

### Community 23 - "validate-asset.cjs"
Cohesion: 0.25
Nodes (13): checkManifest(), formatBytes(), formatOutput(), fs, main(), parseFilename(), path, RULES (+5 more)

### Community 24 - "validate-tokens.cjs"
Cohesion: 0.24
Nodes (11): extensions, formatReport(), fs, getFiles(), main(), parseArgs(), path, patterns (+3 more)

### Community 25 - "inject-brand-context.cjs"
Cohesion: 0.31
Nodes (10): extractColorsFromTable(), extractCoreAttributes(), extractHexColors(), extractImageStyle(), extractTypography(), extractVoice(), fs, generatePromptAddition() (+2 more)

### Community 26 - "embed-tokens.cjs"
Cohesion: 0.20
Nodes (9): args, extractTokens(), fs, minimal, MINIMAL_TOKENS, path, projectRoot, tokensPath (+1 more)

### Community 27 - "duration"
Cohesion: 0.20
Nodes (10): fast, normal, slow, $type, $value, $type, $value, duration (+2 more)

### Community 28 - "test_tailwind_config_gen.py"
Cohesion: 0.20
Nodes (7): Tests for tailwind_config_gen.py, Reduce a generated TS/JS config to a bare assignable object so it can be     han, Regression guard for the missing-comma bug between the ``theme`` block and     `, The property preceding ``plugins`` must end with a comma (pure-Python         ch, The emitted config parses as valid JS via ``node --check``., _strip_to_object(), TestGeneratedConfigIsValidJs

### Community 29 - "_resolve_color_mode"
Cohesion: 0.24
Nodes (7): _query_wants_dark(), True when a styles.csv row describes itself as dark-first., True when the query explicitly asks for a dark theme., Resolve the mode the rest of the output has to agree with., _resolve_color_mode(), _style_is_dark_primary(), TestModeResolution

### Community 30 - "AdminEventsClient.jsx"
Cohesion: 0.25
Nodes (7): AdminEventsClient(), ALLOWED_TYPES, deriveSchedule(), EMPTY_FORM, formatClock(), AdminEventsPage(), getAdminEvents()

### Community 31 - "logo/generate.py"
Cohesion: 0.29
Nodes (9): enhance_prompt(), generate_batch(), generate_logo(), load_env(), main(), Enhance the logo prompt with style and industry modifiers, Generate a logo using Gemini models with image generation      Args:         asp, Generate multiple logo variants with different styles (+1 more)

### Community 32 - "generate-tokens.cjs"
Cohesion: 0.36
Nodes (9): flattenTokens(), fs, generateCSS(), generateTailwind(), main(), parseArgs(), path, resolveReference() (+1 more)

### Community 33 - "._base_config"
Cohesion: 0.22
Nodes (6): Path, Initialize generator.          Args:             typescript: If True, generate ., Determine default output path., Create base configuration structure., Get default content paths for framework., Any

### Community 34 - ".generate"
Cohesion: 0.20
Nodes (6): Execute searches across multiple domains., Select best matching result based on priority keywords., Extract results list from search result dict., Generate complete design system recommendation.          variance/motion/density, Bucket a 1-10 dial value into its tier config. Returns None if value is None., _resolve_dial()

### Community 35 - "events/route.js"
Cohesion: 0.36
Nodes (9): CATEGORIES, DELETE(), guard(), POST(), PUT(), readJson(), STATUSES, validateEnums() (+1 more)

### Community 36 - "sync-brand-to-tokens.cjs"
Cohesion: 0.33
Nodes (8): adjustBrightness(), { execFileSync }, extractColorsFromMarkdown(), fs, generateColorScale(), main(), path, updateDesignTokens()

### Community 37 - "_run"
Cohesion: 0.28
Nodes (8): Path, Regression tests for validate-tokens.cjs.  The validator used to skip any line c, A hardcoded hex on the same line as a var() token is still a violation., A line that references only tokens produces no false positives., _run(), test_flags_hardcoded_hex_sharing_line_with_token(), test_token_only_line_reports_no_violation(), CompletedProcess

### Community 38 - "app/layout.jsx"
Cohesion: 0.25
Nodes (8): BRAND, clerkAppearance, clerkFrontendApiOrigin(), dmSans, inter, metadata, RootLayout(), viewport

### Community 39 - "radius"
Cohesion: 0.24
Nodes (10): $type, $value, $type, $value, primitive, radius, shadow, full (+2 more)

### Community 40 - ".generate_config_string"
Cohesion: 0.20
Nodes (6): Generate configuration file content.          Returns:             Configuration, Generate TypeScript configuration., Generate JavaScript configuration., Format plugins array for config.          Validates each plugin name against a s, Add indentation to JSON string., Write configuration to file.          Returns:             Tuple of (success, me

### Community 41 - "format_ascii_box"
Cohesion: 0.25
Nodes (8): ansi_ljust(), format_ascii_box(), hex_to_ansi(), Convert hex color to ANSI True Color swatch (██) with fallback., Like str.ljust but accounts for zero-width ANSI escape sequences., Create a Unicode section separator: ├─── NAME ───...┤, Format design system as Unicode box with ANSI color swatches., section_header()

### Community 42 - "instagram.js"
Cohesion: 0.39
Nodes (7): fetchInstagramReels(), FIELDS, formatDate(), isInstagramConfigured, isReel(), normalise(), toCaption()

### Community 43 - "_filter_anti_patterns_for_mode"
Cohesion: 0.43
Nodes (3): _filter_anti_patterns_for_mode(), Drop "avoid dark mode" advice once dark mode is the resolved answer., TestAntiPatternGating

### Community 44 - "compilerOptions"
Cohesion: 0.29
Nodes (6): compilerOptions, baseUrl, paths, exclude, .next, node_modules

### Community 45 - "dates.js"
Cohesion: 0.48
Nodes (4): getEventDateInPune(), isEventExpired(), startOfTodayInPuneIso(), todayInPune()

### Community 46 - "sm"
Cohesion: 0.60
Nodes (5): sm, sm, sm, $type, $value

### Community 47 - "messages/page.jsx"
Cohesion: 0.47
Nodes (4): AdminMessagesClient(), STATUSES, AdminMessagesPage(), getMessages()

### Community 48 - "whats-happening/page.jsx"
Cohesion: 0.60
Nodes (5): addDays(), describe(), fetchLiveEvents(), metadata, WhatsHappeningPage()

### Community 49 - "auth.js"
Cohesion: 0.53
Nodes (4): getAdminEmails(), getOptionalUser(), isAdmin(), requireAdmin()

### Community 53 - "lg"
Cohesion: 0.60
Nodes (5): lg, $type, $value, lg, lg

### Community 54 - "bookings/page.jsx"
Cohesion: 0.60
Nodes (3): AdminBookingsClient(), AdminBookingsPage(), getSpaceRequests()

### Community 55 - "verify-payment/route.js"
Cohesion: 0.70
Nodes (4): clampSeats(), POST(), resolveEventId(), resolveOrderContext()

### Community 56 - "AccountClient.jsx"
Cohesion: 0.50
Nodes (4): AccountClient(), DATE_FULL, DATE_SHORT, titleCase()

### Community 57 - "NavAuth.jsx"
Cohesion: 0.70
Nodes (4): NavAuth(), readCachedAvatar(), readClientUat(), writeCachedAvatar()

### Community 58 - "SpaceExplorer.jsx"
Cohesion: 0.40
Nodes (3): CONFIGURATIONS, GUESTS, WHEN

### Community 59 - "xl"
Cohesion: 0.67
Nodes (4): xl, xl, $type, $value

### Community 60 - "md"
Cohesion: 0.67
Nodes (4): $type, $value, md, md

### Community 61 - "default"
Cohesion: 0.67
Nodes (4): $type, $value, default, default

### Community 62 - "validate_data.py"
Cohesion: 0.83
Nodes (3): _check_file(), main(), _read_rows()

### Community 63 - "booking/route.js"
Cohesion: 0.67
Nodes (3): clean(), LIMITS, POST()

### Community 64 - "contact/route.js"
Cohesion: 0.67
Nodes (3): clean(), LIMITS, POST()

### Community 66 - "account/page.jsx"
Cohesion: 0.67
Nodes (3): AccountPage(), getUserData(), metadata

### Community 67 - "[slug]/page.jsx"
Cohesion: 0.83
Nodes (3): EventDetailPage(), generateMetadata(), getEvent()

## Knowledge Gaps
- **185 isolated node(s):** `fs`, `path`, `fs`, `path`, `fs` (+180 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `primitive` connect `radius` to `gray`, `color`, `spacing`, `fontSize`, `duration`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Why does `BM25` connect `BM25` to `DesignSystemGenerator`, `search`, `design_system.py`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Why does `color` connect `gray` to `radius`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `TailwindConfigGenerator` (e.g. with `TestGeneratedConfigIsValidJs` and `TestTailwindConfigGenerator`) actually correct?**
  _`TailwindConfigGenerator` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 10 inferred relationships involving `DesignSystemGenerator` (e.g. with `TestDomainDetection` and `TestPersistence`) actually correct?**
  _`DesignSystemGenerator` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `fs`, `path`, `fs` to the rest of the system?**
  _185 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ShadcnInstaller` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._