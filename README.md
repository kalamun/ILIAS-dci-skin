# ILIAS DCI-skin

This skin for ILIAS LMS (ilias.de) need to be used with the DCI-skin-plugin.
This skin is developed by Kalamun (https://kalamun.net).

## Installation

### Install the DCI-skin
Start at your ILIAS root directory
```bash
mkdir -p public/Customizing/skin
cd public/Customizing/skin
git clone https://github.com/kalamun/ILIAS-dci-skin.git dci
```
Assign the skin to a non-admin user.

### Requirements
* ILIAS 11 (branch `ilias11`; use branch `v10` for ILIAS 10)
* PHP 8.3 or 8.4 (ILIAS 11 requirement)
* DciSkin UserInterfaceHook plugin (it replaces `{SKIN_URI}`, `{BODY_CLASS}`, `{DCI_COURSE_MENU}`,
  `{LANGUAGE_SELECTOR}`, `{LOGIN_THUMBNAIL}`... in the templates below, for every user of the skin,
  administrators and tutors included). The templates load the skin's CSS, JS, fonts and images from
  `{SKIN_URI}` (always write the placeholder, never the actual path): without the plugin the skin is not
  styled. The CSS files refer to the skin's fonts and images with paths relative to the stylesheet. The logo links to
  `ilias.php?baseClass=ilDashboardGUI&cmd=jumpToSelectedItems`; DciSkin redirects that URL to the configured
  homepage (`dci_homepage_url`).

## ILIAS 11 compatibility

### Where template overrides must live
ILIAS 11 (`ilTemplate::getTemplatePath()`) looks for an override of a core template in, in this order:

1. `public/Customizing/skin/dci/dcistyle/<module>/<template>`
2. `public/Customizing/skin/dci/<module>/<template>`

where `<module>` is the component path (`components/ILIAS/Table`, `components/ILIAS/Init`, ...).
For UI framework templates the module is always `components/ILIAS/UI` and the template name is the path
below `components/ILIAS/UI/src/templates/default/` (e.g. `Layout/tpl.standardpage.html`).
The legacy shortcuts `UI/...`, `UI/src/...` (still accepted by ILIAS 10), `Services/...` and `Modules/...`
are **no longer** looked up. The UI overrides have therefore been moved from `UI/` to `components/ILIAS/UI/`
(this path also works on ILIAS 10).

| Override (in this repository) | Core template (ILIAS 11) |
|---|---|
| `tpl.main.html`, `tpl.page_content.html` | `templates/default/` |
| `components/ILIAS/UI/Layout/tpl.standardpage.html` | `components/ILIAS/UI/src/templates/default/Layout/` |
| `components/ILIAS/UI/MainControls/{tpl.mainbar,tpl.metabar,tpl.footer,Slate/tpl.slate}.html` | `.../MainControls/` |
| `components/ILIAS/UI/Symbol/tpl.glyph.html` | `.../Symbol/` |
| `components/ILIAS/COPage/tpl.page.html` | `components/ILIAS/COPage/templates/default/` |
| `components/ILIAS/Init/tpl.login.html` | `components/ILIAS/Init/templates/default/` |
| `components/ILIAS/Table/tpl.table2.html` | `components/ILIAS/Table/templates/default/` |
| `components/ILIAS/UIComponent/Tabs/tpl.tabs.html` | `components/ILIAS/UIComponent/Tabs/templates/default/` |
| `Modules/_LearningModule/tpl.fullscreen.html` | **inactive on purpose** (the `_` prefix and the obsolete `Modules/` path mean ILIAS never loads it; the active path would be `components/ILIAS/LearningModule/tpl.fullscreen.html`) |

Core changes 10 -> 11 reported into the overrides:
* `tpl.standardpage.html`: `<body>` gets the core class `c-layout__page` (kept together with `{BODY_CLASS}`).
* `tpl.glyph.html`: new glyphs `checked`/`unchecked`, plus `owner`/`presenter`/`date`/`location`
  (already in ILIAS 10 core, missing here). A missing block makes ILIAS throw "block not found" when the glyph is rendered.
* `tpl.login.html`: CAS login block removed (CAS is gone from ILIAS 11).
* `tpl.table2.html`: table template editor (`template_editor*`, `{TEMPLATE_SELECTOR}`) removed;
  block `tbl_header_top_select_column` and `{TBL_HEADER_CELL_TITLE}` added (used by `ilTable2GUI`, the missing block made
  tables with a selection column crash).
* `tpl.tabs.html`: tabs are rendered from `{LINK}` (a UI link) in ILIAS 10 and 11; the old `{TAB_LINK}`/`{TAB_TEXT}` variables were
  no longer filled. DCI change kept: no `ilCollapsable` class.

Removed orphan overrides (no such core template in ILIAS 10 nor 11): `components/ILIAS/PermanentLink/tpl.permanent_link.html`,
`components/ILIAS/UICore/tpl.footer.html`.

### How the CSS is built
`dcistyle/dcistyle.css` is the "system style" file ILIAS adds to every page (`ilUtil::getStyleSheetLocation()`).
It is **intentionally empty**: it is not a compiled copy of Delos. The DCI skin does not use Delos at all; the whole look comes
from the hand written files in `css/` (`init.css` resets everything), linked directly from `tpl.standardpage.html`:

`init.css`, `typography.css`, `colorscheme.css`, `layout.css`, `course.css`, `ilias.css`, `forms.css`, `modal.css`, `inbox.css`, `certificate.css`.

`forms.css` styles the UI framework (KS) Standard Forms (`form.c-form`, `.c-input`) used by ILIAS 11 for pages such as
Personal Settings, so that they look like the DCI legacy property forms (label column ~1/3, grey separators, grey bylines,
optional/switchable groups on a light grey background, collapsed when unchecked). Login and legal document forms keep
their own rules in `layout.css`.

There is therefore no "Delos 10 + DCI diff" to rebase on Delos 11. Consequence: any ILIAS UI component that is not styled in
`css/` is displayed with browser defaults, in ILIAS 10 as in ILIAS 11. Components that are new in ILIAS 11 and not covered
by `css/`: Navigation *Sequence* (used by the new test player), *Tree Select* input, option filter of radio/multi-select inputs.
If one of them must look right, add rules in `css/` (Delos 11 sources for reference:
`templates/default/070-components/UI-framework/...`).

If one day the skin should be based on Delos, the method is: compile `templates/default/delos.scss` of the target ILIAS version
(`sass delos.scss dcistyle.css`), copy the result to `dcistyle/dcistyle.css`, then keep `css/*.css` loaded after it in
`tpl.standardpage.html` (this order is already in place).

### JavaScript
`js/dom.js` uses only vanilla DOM APIs (no jQuery, no `il.*` API). Selectors checked against ILIAS 11:
the password reveal control is a shy `<button>` in ILIAS 11 (an `<a>` glyph in ILIAS 10); both are now supported.
`js/jquery-3.7.0.min.js` and `js/jquery-ui.min.js` are not loaded by any template (ILIAS ships its own jQuery).

### Changelog
* ILIAS 11 review fixes (lots 1 to 4):
  * SEC-SKN-001: internal page menu captions are written with `textContent` (no HTML injection from accordion captions or headings).
  * SEC-SKN-004: only `http(s)` links are opened in the modal iframe; other schemes keep the browser's default behaviour.
    Third-party pages are framed with `sandbox` (no top navigation) and `referrerpolicy="no-referrer"`; ILIAS pages (same origin) are unchanged.
  * SEC-SKN-005: external link popups are opened with `noopener,noreferrer`, and only for `http(s)` links.
  * CON-01: templates no longer depend on `{SKIN_URI}` / `{DCI_HOMEPAGE_URL}` being replaced by DciSkin.
* Templates use `{SKIN_URI}` again for the skin's own URL (reverts CON-01 for `{SKIN_URI}`): DciSkin now
  replaces it for every user of the skin, administrators and tutors included.

### Support
* Bug reports and feature requests: open a ticket in https://github.com/kalamun/ilias-jitsi/issues
