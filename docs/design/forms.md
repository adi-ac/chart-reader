# Forms: TextInput

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/color.md](../decisions/color.md) (input edge, errors), [docs/decisions/type.md](../decisions/type.md) (`field-label`).

TextInput is the only form control. There's no select, textarea, checkbox, radio or switch. Don't build one; ask. The product's questions are answered with one-tap choices, which are secondary Buttons, not inputs (`PRODUCT.md`, The flow).

## TextInput

A labelled field with an optional hint and error. The label (`text-field-label`, `ink`) sits 8px above a 36px field (`h-input`) with a 1px `control-edge` edge, `rounded-input`, no fill, and `text-ui` text: 14px on wider screens, 16px on phones so iOS never zooms. It works controlled (`value` and `onChange`) or uncontrolled (`defaultValue`), like a native input. It's as wide as its parent, so constrain the parent (`max-w-lede`), not the field.

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | string, **required** | always visible. A placeholder is never the label. |
| `hint` | string | `text-caption ink-muted` under the field, linked with `aria-describedby` |
| `error` | string | sets `aria-invalid`, turns the edge `ink`, and shows the message in `text-caption ink` after an alert icon, linked with `aria-describedby` |
| `type` | `"text"` (default), `"email"`, `"search"`, `"url"`, `"tel"`, `"number"` | |
| `id` | string | generated if left out |
| native input props | all but `className`, `style` | `inputMode`, `autoComplete`, `name`, `disabled` … |

Errors have no hue. Pink is Unreadable, and a red would be a sixth color fighting the chart. Don't add an error color, a red edge or a colored icon.

```tsx
// Correct
<form className="grid max-w-lede gap-6">
  <TextInput label="Axis starts at" hint="The lowest value printed on the axis" inputMode="decimal" autoComplete="off" />
  <TextInput label="Axis starts at" error="Enter a number, like 2.00" defaultValue="two dollars" />
</form>

// Incorrect: a placeholder as the label, a red error, and a hand-made field
<TextInput label="" placeholder="Axis starts at" />
<p className="text-unreadable-icon">Enter a number</p>
<input className="rounded-input border border-control-edge px-3 text-ui" />
```

Disabled fields use `disabled` and `on-disabled`, which are exempt from contrast.
