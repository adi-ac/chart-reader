# Labels: StatusChip, Tag

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/color.md](../decisions/color.md).

```
Does it say where a value stands with the person, and can an answer change it?   → StatusChip
Does it say what kind of note this is, fixed when the chart was read?            → Tag
```

A chip is a filled pastel pill with an icon. A tag is an outline. A tag is never filled, so it can't be read as a state.

## StatusChip

One of the four states, always with its icon and its words, so the state never rests on color. It's 24px tall on one line, and a long reason wraps instead of being cut off, with the same space above and below its lines as a one-line chip has (`chip-pad-y`: (24px − one line) / 2). The status hues are reserved for this component.

Kinds: `confirmed`, `unconfirmed`, `unreadable`, `question`. Nothing else exists.

- `confirmed`: the person confirmed the value, or answered the question it depended on.
- `unconfirmed`: the claim rests on an assumption: the best guess after a skipped question ("Unconfirmed: assumed the axis starts at 0"), or something the chart doesn't settle, such as a missing unit or time range (`PRODUCT.md`, What v1 reads). Say what it assumed.
- `unreadable`: the read couldn't read this part.
- `question`: a question is open and this note depends on it. The default words are "Waiting on your answer".

| Prop | Type | Notes |
| --- | --- | --- |
| `kind` | `"confirmed"`, `"unconfirmed"`, `"unreadable"`, `"question"` | |
| `children` | ReactNode | the words. They default to the state's name, but a specific reason reads better. |

```tsx
// Correct
<StatusChip kind="confirmed">Confirmed: the fare axis starts at $2.00</StatusChip>
<StatusChip kind="unconfirmed">Unconfirmed: assumed the axis starts at 0</StatusChip>
<StatusChip kind="question" />

// Incorrect: a hand-made chip, and a status hue used for something that isn't a state
<span className="rounded-chip bg-confirmed px-2.5 text-label">Done</span>
<p className="text-unreadable-icon">Copied!</p>
```

## Tag

The kind of a claim or a limit, as an outlined label: 24px tall, `rounded-tag`, a 1px `line` outline, `text-label ink`. Interpretation's outline is dashed.

Kinds, closed:

| For | Kind | Words |
| --- | --- | --- |
| Claims | `read-off-chart` | Read off chart |
| | `calculated` | Calculated |
| | `interpretation` | Interpretation (dashed) |
| Limits | `misleading-axis` | Misleading axis |
| | `gap-in-data` | Gap in data |
| | `missing-context` | Missing context |
| | `unchecked-value` | Unchecked value |

The words are fixed: Tag takes no children. Claim kinds go only on claims and limit kinds only on limits. TypeScript accepts either kind on either note (`TagKind` is their union), so the rule is yours to keep. The types `ClaimTagKind` and `LimitTagKind` are exported if you want the compiler to keep it for you.

| Prop | Type |
| --- | --- |
| `kind` | `TagKind`, required |

```tsx
// Correct
<Tag kind="calculated" />
<Tag kind="misleading-axis" />

// Incorrect: custom words, and a filled tag
<Tag kind="calculated">Math</Tag>
<span className="rounded-tag bg-secondary px-2.5 text-label">Calculated</span>
// Incorrect: a tag standing in for a state. "Hasn't answered yet" is <StatusChip kind="question" />.
<Tag kind="unchecked-value" />
```
