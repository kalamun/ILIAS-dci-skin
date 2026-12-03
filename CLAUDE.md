# DCI skin

## Skin URL in templates

In the templates (`*.html`), always write the skin's own URL as `{SKIN_URI}`, never as the actual path
(`./Customizing/skin/dci`) or as a full URL:

```html
<link rel="stylesheet" type="text/css" href="{SKIN_URI}/css/layout.css" />
<img src="{SKIN_URI}/images/dci-logo.svg" alt="DCI logo" />
```

The DciSkin UserInterfaceHook plugin (`dciSkin_layout::apply_custom_placeholders()`) replaces the
placeholder for every user of the skin, administrators and tutors included.

CSS files do not use the placeholder: they refer to the skin's files with paths relative to the
stylesheet (`url('../fonts/...')`).
