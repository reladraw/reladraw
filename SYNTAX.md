# Syntax reference — 0.39.0

What the language accepts. The changelog at the end lists what changed in each published version; 0.17.0's changes are large, and its entry has a table of every old spelling and what to write instead.

One idea runs through all of it: **the file says where things go, and the tool draws what it says.** It never chooses an arrangement, never moves a box to make room for something, and never finds its own way round anything. Where the result may not read as meant (two boxes on one spot, a line through a box, a text on a text), it draws it as written and prints a *finding* saying where and by how much. The fix is always something you write.

The worked example is `examples/arch.reladraw`, transcribed from the hand-drawn reference beside it. Every file in `examples/` renders without findings.

## The file

### Statements and lines

A file is a list of statements. Each starts at the beginning of a line, and nothing nests. A long statement may continue onto the lines after it by indenting them:

```
node desktop1 "Desktop 1 / Linux" (inside top, align: left)
  badge: monitor
node desktop1.files "shared folder"
```

A line that starts with whitespace continues the statement above it, and a blank line or the next unindented line ends it. How much whitespace makes no difference, so nothing can depend on indentation you can't see. A bracket may stay open across lines. Indentation only lets a statement wrap; it never puts one thing inside another.

An indented line with nothing to continue, at the top of the file or after a blank line, is an error, and so is an indented line that starts with a statement keyword such as `node`. Both are almost always a stray indent, and both say to remove it.

`//` starts a comment, which runs to the end of the line and may trail a statement. An indented comment line sits inside the statement it follows; an unindented one ends it. `#` is not a comment, because it opens a hex color.

### The statements

| keyword | makes |
|---|---|
| `node` | a box, a picture, or a bare text ([Nodes](#nodes)) |
| `edge` | a line between two things ([Lines](#lines)) |
| `point` | a named point ([Points and regions](#points-and-regions)) |
| `region` | a named rectangle ([Points and regions](#points-and-regions)) |
| `bundle` | a path several lines share ([Bundles](#bundles)) |
| `guide` | a first word that makes a `node`, `edge`, `point` or `region` reference-only ([Guides](#guides)) |
| `style` | a named bundle of appearance ([Styles](#styles)) |
| `default` | appearance every thing of one kind wears ([Defaults](#defaults)) |
| `diagram` | settings for the whole drawing ([The diagram](#the-diagram)) |
| `icon` | a picture of your own ([Your own icons](#your-own-icons)) |
| `description` | text about a box or a line, for the page's panel ([Descriptions](#descriptions)) |

`box`, `link`, `note`, `deck`, `rect` and `arrow` at the start of a statement are refused by name, each quoting what to write instead.

### Heads, keys and phrases

A statement is a positional head (the keyword, a name and a text) followed by attributes and placements in any order:

```
node server "Home Server" (inside top)  left of cluster  badge: monitor
//   ^      ^             ^             ^                ^
//   name   text          its bracket   a placement      an attribute
```

What every statement of a kind has is positional; what is optional is a key. A word ending in a colon opens an attribute and nothing else does, so the two never need telling apart by position. A key may touch its value: `gap:tight` is `gap: tight`. Relations stay phrases, `right of api` or `between c and d`, because a phrase is the sentence a person would say and a key like `right-of: a` falls apart with several targets, a gap or a part.

**A value ends when its own shape is complete.** `height: 0.5 group height  right of a` reads a size, then a placement. `to: top, right of z` keeps `right of z` inside `to:`, because it is part of that value. So word order stays free and nothing is ambiguous.

**A bracket modifies the one thing it follows.** A setting that belongs to one part of a statement is written in brackets right after that part: a placement's `(gap: wide)`, a text's `(size: small, wrap: 30)`, a line's `line: (path: square)`, a layout's `layout: column (gap: none)`, a waypoint's `b top (gap: wide)`. The scope is visible instead of inferred. Inside a bracket the comma is optional, and spaces around it don't matter: `(corners: rounded,path: square)` and `(corners: rounded , path: square)` are both `(corners: rounded, path: square)`.

### Names and words

A name is unique across nodes, points, regions, lines and bundles. It may not contain `:`, which would make it a key, `,`, which separates the items of a list, or `;`, which is reserved. A dot means a child: `server.docker` is inside `server`, and the parent must be declared first. Moving a node to another parent is a rename.

Every word the language owns that has more than one part is hyphenated (`from-mark:`, `bottom-left`, `min-height:`, `align-children:`), while a phrase of separate words stays spaced (`left of`, `even with`). A name you choose should look chosen: the examples use underscores (`some_region`). `to_mark:` is refused by name, pointing to `to-mark:`.

**One spelling for each thing.** An alternative spelling is refused by name, pointing to the one the language uses: `below of a` names `below a`, and `left a` names `left of a`.

### Texts

A text is quoted. ` / `, a slash with whitespace on both sides, breaks the line, so `TCP/IP`, `16/9` and URLs survive as written. The escapes are `\"`, `\\`, `\/` (a spaced slash that doesn't break) and `\[` (a literal bracket, since `[` opens markup).

A node with no text shows its name, and a dotted name shows only its last part: `node server.docker` reads "docker". The name is never prettified. `""` says a node deliberately has none. A node drawn as a picture shows no text unless one is written.

A `"""` string takes everything between its marks as written, quotes and line breaks included. It is accepted only for an icon's SVG and a description's text ([Descriptions](#descriptions)).

### Numbers and the file's unit

A distance (a gap, a size, a padding, `2 right of a`) is measured in the file's unit, which is small: an ordinary one-line box is about 4 units tall. The gap words are whole numbers of it:

| word | units |
|---|---|
| `none` | 0 |
| `tight` | 2 |
| `normal` | 4 (the default) |
| `wide` | 8 |

A distance below the words is a number, `1 right of a` or `0.5 right of a`, and a number may start at its decimal point, `.5`. A unit is 12 pixels at the normal text size.

An appearance number is a multiple of its own normal: `(size: 1.2)` is text 20% bigger, `thickness: 2` a line twice the normal width. So a bare number has two scales, and `thickness: 1` is not `gap: 1`. The one exception is a region's `opacity:`, an amount from `0` (none) to `1.0` (solid), not a multiple of anything.

A suffix `px` fixes any of these in pixels, so it doesn't follow the file: `(size: 16px)`, `thickness: 3px`, `(gap: 12px)`. A bare number never means pixels.

A fraction is written `1/3` or as a decimal, `0.25`, and is measured from the first-named thing. **No distance is negative**: `-4 right of a` is refused, pointing to `4 left of a`, or to `inside` or `on` for a box meant to overlap.

Named values are preferred where they exist: change what `tight` means and every tight gap follows.

## Nodes

```
node <name> ["<text>" [(<text settings>)]] [<placement> | <attribute>] ...
```

### The body

Every node has one body, the thing drawn where it is, named by one of two keys.

`shape:` is the outline. A shape geometry has a word for is named by it, and takes settings in a bracket after its name for what its box doesn't decide: an amount, in the file's unit, and a direction, whose first word below is the default.

| shape | draws | its bracket |
|---|---|---|
| `rectangle` | the plain box, its corners rounded unless `corners: sharp`; the default | |
| `document` | the box with its top-right corner folded, for an artifact rather than a process; its other corners follow `corners:` | `fold:` |
| `circle` | a circle sized to hold its text; given a `width:` and a `height:` that differ, an ellipse | |
| `diamond` | a diamond, a flowchart's decision | |
| `pill` | a box with both ends round, a flowchart's start or end | |
| `parallelogram` | a slanted box, a flowchart's input or output | `slant:`, `lean: right \| left` |
| `hexagon` | a box with pointed ends, a flowchart's preparation | `point:` |
| `trapezoid` | a box narrower at one end, a flowchart's manual operation | `taper:`, `narrow: bottom \| top` |
| `triangle` | a triangle, a flowchart's merge (down) or extract (up) | `aim: down \| up \| left \| right` |
| `cylinder` | a cylinder standing, or `lying` on its side, for stored data | `cap:`, `lying` |
| `table` | a name over rows of cells: an ERD entity, a UML class, a key/value box ([A table](#a-table)) | `title:`, `headings:`, `column-styles:` |
| `none` | no outline, fill or padding: bare text, or an invisible container | |

```
node in    "read input"  shape: parallelogram (slant: 2, lean: left)
node queue "queue"       shape: cylinder (cap: 1.5, lying)  right of in
node flat  "valid?"      shape: diamond  width: 20  height: 5  below in
```

A flowchart shape geometry has no word for is named `flow-` and what it means, and drawn the way the flowchart standard draws it, with no settings:

| shape | draws |
|---|---|
| `flow-subprocess` | a step drawn as its own chart: a box with a bar inside each side |
| `flow-document` | a document as the standard draws it, its bottom wavy |
| `flow-off-page` | continued on another page: a box pointed at the bottom |
| `flow-delay` | a delay or a wait: a box with its right end round |
| `flow-manual-input` | typed in by hand: a box whose top slopes |
| `flow-stored-data` | the standard's other storage: curved ends, the right one hollow |
| `flow-loop-start`, `flow-loop-end` | the start and end of a loop: a box with two corners cut, at the top or the bottom |
| `flow-card` | a punched card: a box with its top-left corner cut |
| `flow-display` | a screen: pointed on the left, round on the right |
| `flow-tape` | magnetic tape: a circle with a tail |
| `flow-punched-tape` | paper tape: wavy top and bottom |
| `flow-collate` | collate: two triangles point to point, its text on a patch where they meet |

`icon:` is a picture the node is drawn *as*, with no box. The pictures are [Lucide](https://lucide.dev)'s icons, named as Lucide names them and all listed at [lucide.dev/icons](https://lucide.dev/icons): `server`, `database`, `laptop`, `smartphone`, `hard-drive`, `cloud`, `package`, and a few thousand more. They are drawn in lines of the theme's icon color. `boxes` is the symbol for "several", not a count; where the number matters they are separate nodes, each `icon: box`.

```
node dump "db dump / (app 1)"  shape: document
node aside "Written by a nightly cron job." (wrap: 30)  shape: none  below dump (gap: tight)
node svc  icon: box  right of dump
```

Writing both keys is an error naming both. An unknown shape is refused with the whole set, and so is a setting the shape doesn't take. An unknown icon is refused with the nearest names, `icon: phon` asking whether you meant `phone` or `megaphone`, and the address of the full list. A shape is named for how it looks, `diamond` and never `decision`, and no picture has two names.

**Size and text.** A shape grows until its text, with its padding, fits at the shape's middle, the center of its area: a diamond is twice the padded text each way, and a triangle's text sits a third of the way from its base. A stated `width:` and `height:` stretch the shape to fill them, which is how a diamond is made flatter; a text that no longer fits is drawn as it is and reported as `text-overflow`. The text-position words of a [node's text](#where-it-sits), such as `(inside bottom)`, move it off the middle. `flow-collate`'s text sits on a patch of its own fill where its two triangles meet; `(fill: none)` in the text's bracket draws it without one.

**Sides.** A side of a shape is the stretch of its outline between the lines from its middle to two corners of its box: a rectangle's sides, a circle's quarters, and on a diamond the stretch round each point. So `from: right` leaves a diamond from its right point, as a flowchart's "no" does, and means the same on every shape. A corner such as `top-right` is where the line from the middle to that corner of the box meets the outline: on a circle halfway between its sides, on a diamond the middle of an edge. Several line ends on one side spread along it.

A picture can't contain anything. A `shape: none` node with children is an invisible container ([Containers](#containers)). A circle can hold other nodes, centered in it; the other shapes don't hold nodes yet, and one with children is refused.

**Corners.** `corners: sharp` draws a box's corners square, and `corners: rounded`, the default, draws them as they always were. It is the same word and values as a line's `corners:`. It reaches every outline with corners that round: a rectangle, a container, a `flow-subprocess`, and a document's three round corners, whose fold stays as it is. Every other shape is drawn with its points sharp, so `corners:` written on one is refused; from a style or a default it lands only on the nodes it can. A picture and bare text have no outline, so they refuse it too. Like a color, it never moves anything.

```
style plain  corners: sharp
node api "API"  style: plain
node spec "spec"  shape: document  corners: sharp  right of api
```

**Bare text.** `shape: none` is how to write a note, a caption or a title over a diagram. Its text starts one step smaller than a box's, because an aside at full size reads as a statement; `(size: normal)` overrides that. Nothing bounds bare text the way a border bounds a box, so give a sentence-length one a `wrap:`.

### A table

`shape: table` draws its name centered in a band at the top, and its children under it as rows, left-aligned. A `|` in a row's text splits it into cells, and the cells line up in columns down the whole table. A child that holds rows of its own is a section, with a rule above it.

```
style type  text: (color: theme-muted)
style key   text: (color: orange)

node users "users"  shape: table (headings: "column | type | key", column-styles: -, type, key)
node users.id          "id | int | PK"
node users.email       "email | text"
node users.created_at  "created_at | timestamp"

node account "Account"  shape: table  right of users
node account.fields
node account.fields.owner      "- owner: String"
node account.fields.balance    "- balance: Money"
node account.methods
node account.methods.deposit   "+ deposit(amount): void"
node account.methods.balance   "+ balance(): Money"
```

Its bracket takes these settings, in any order:

| setting | says |
|---|---|
| `title: (fill: …)` | the color of the band behind the name; otherwise the border's color, faint |
| `headings: "a \| b"` | a first row naming the columns, split like any row, with a rule under it; muted unless `headings-style:` says otherwise |
| `headings-style: head` | the style the headings row wears: its fill colors the row, and what it says about text reaches the headings |
| `column-styles: -, type, key` | a style for each column's cells, in order, under the headings; `-` leaves a column as it is |
| `column-gap: wide` | the room between columns, as any gap: `tight`, `normal`, `wide`, a number or pixels |
| `column-widths: 9, -, -` | the least each column is, in order, in the file's unit or pixels; `-` is as wide as it holds |

`fill:` colors the body, as on any box, and the rules are drawn in the border's color and thickness. A row wears its own `style:`: a fill colors the row across the table, and what the style says about text reaches its cells, under the column's. A column's style is about its cells' text, so one that says nothing about text is refused. `\|` is a bar in a cell rather than a split. A table with an empty text, `""`, has no band.

**Rows are named, so a line can end at one**, meeting the table's side level with that row:

```
edge orders.user_id [erd-zero-or-many] -- [erd-one] users.id
```

**A style may carry the whole table**, its bracket included, which is how a file names what its tables are:

```
style erd_entity  shape: table (column-styles: -, type, key)
node users "users"  style: erd_entity
node users.id  "id | int | PK"
```

The table places and sizes its rows, so a placement, `layout:`, `width:` or `height:` on a row is refused, and so is `layout:`, `gather-children:` or `padding:` on the table. A section has no text of its own; one with a text is refused. `shape: erd`, `entity`, `record` and `class` are refused, naming `shape: table`.

### Your own icons

`icon <name>` declares a picture, and from then on `icon: <name>` and `badge: <name>` use it as they would a built-in one. The picture is SVG, pasted between `"""` marks or read from a file:

```
icon crate """
<svg viewBox="0 0 24 24">
  <path d="M3 7 L12 3 L21 7 L21 17 L12 21 L3 17 Z" fill="none" stroke="currentColor"/>
</svg>
"""

node store "Warehouse"  badge: crate
node more  icon: crate  right of store
```

- **It keeps its own colors** on every theme. What it leaves to `currentColor` takes the theme's icon color, which is how a one-color icon follows the theme.
- **It is fitted to the icon's square** by its `viewBox`, or with none by its `width` and `height`; with neither it is refused, since nothing says how big it is.
- **Its ids and class names are renamed**, so two icons that both call a gradient `a` don't collide.
- **Script is refused**: a `<script>` element or an `on…` attribute.

A letter icon is a few letters in a circle, with `letters:` and, if wanted, its colors: `icon gh  letters: "GH"  fill: #24292f  text: white`. A color left out is the theme's: the circle one of its two accents, picked from the letters so the same letters get the same one, and the letters that accent's own text color. It goes anywhere a picture does, as a node's `icon:`, a `badge:`, or a link's badge.

A file (`icon rack "./rack.svg"`) is found relative to the diagram's own file. Only the command line can read one; in the playground or a web page, paste the SVG. A declared name replaces a built-in of the same name, and declaring one name twice is an error. Every picture is drawn into the output as path data, so the SVG stays standalone.

### Badges

`badge: <icon>` makes a picture part of the node's label: the whole text, however many lines, with the picture beside it, placed as one unit.

```
node drive "External HD"  badge: hard-drive
```

It is shorthand for a child joined to the text ([Joined to the text](#joined-to-the-text)), and this is what it stands for:

```
node drive "External HD"
node drive.badge  icon: hard-drive  1 right of drive text  join-with: drive text
```

The text keeps its own position words, so `node d1 "Desktop 1 / Linux" (inside top, align: left)  badge: monitor` puts the label, picture and all, in the top-left corner. On a box with nothing else in it the label is centered; on a box with children it takes the title's place and the children go under it. The picture is two lines of text tall and can be named like any child (`below drive.badge`, `edge a -> drive.badge`). Declaring `drive.badge` yourself beside a `badge:` is an error naming both ways out. Only a box can wear one.

With an empty text, `node flag "" badge: hard-drive`, the node is exactly the picture and its padding, since an empty text takes no room.

**A picture that is a thing of its own is a child**, placed like any other: `node drive.mark  icon: hard-drive  1 right of drive text` beside the text. Placed against the text without `join-with:`, it is not part of the label: the text stays where it would be without it, and the box grows to hold both. In the corner of a box its other children size, `node laptop.mark  icon: laptop  inside laptop top-right  stays above laptop.photos` ([Against its own parent](#against-its-own-parent)). A corner of a box with nothing in it but its text is on the text.

### Padding

A stack of cards, which `deck:` used to draw, is a container: [`layout: deck`](#a-stack-of-cards-layout-deck).

`padding:` is the room between a box's edge and what it holds, in the file's unit: `padding: 2`. On a region it is measured outward instead ([Points and regions](#points-and-regions)). One side's padding is `padding-top:`, `padding-right:`, `padding-bottom:` or `padding-left:`, over `padding:` on that side only: `padding: 2  padding-right: 4` is 2 all round and 4 on the right. A container's title keeps `padding:` from the edge, so a side's padding widens the room round the children without moving the title out of its corner. A circle has no sides, so a side's padding on one is refused.

## Placing a box

A *placement* says one thing about where a node goes, and a node carries as many as it needs. Nothing else places a box: no line, no text, no neighbor.

### Directions and gaps

```
above X           below X           left of X         right of X
above-left of X   above-right of X  below-left of X   below-right of X
```

**A gap is exactly what was said.** `right of a` puts the box a `normal` gap from `a`'s right side. The gap goes in the placement's bracket, `right of a (gap: tight)`, or as a distance in front, `2 right of a`; writing both is refused as said twice. A diagonal distance is per axis: `2 below-right of a` is 2 across and 2 down.

**A lone direction also centers on its target.** `right of a` alone puts the box level with `a`'s center, because walking right from something keeps you on its center line. That half gives way as soon as another placement says how high, whichever box it is written on: with `node b right of a` and `node a even with b.1`, B goes where B.1 is level with A, rather than centered on it.

```
node parser
node resolver  right of parser
node renderer  right of resolver (gap: wide)
node notes "notes"  below resolver (gap: tight)  shape: none
```

**A gap belongs to the relationship, not the node.** One box may want different distances on different sides, so each placement carries its own. `gap:` on a node or in a style is refused, quoting the bracket form.

`right of server.docker` places a top-level node against something nested: containers scope names, not placement.

### Several targets at once

A placement may name several targets, joined by `and` or commas: `right of a, b and c`. It places against the box bounding them all, a region nobody had to declare. A distance and a direction after the `and` or comma start another placement instead: `right of a and 2 above c top` is `right of a  2 above c top`. To place against a point and a box together, name the point first: `point p  2 above c top-center`, then `right of a and p`. A lone direction centers on that region, which is how one row is offset against another:

```
node a  icon: box
node b  right of a (gap: tight)  icon: box
node c  right of b (gap: tight)  icon: box
node d  below a and b (gap: tight)  icon: box
node e  below b and c (gap: tight)  icon: box
```

A comma promises another target, so `right of a, gap: tight` is refused, naming the comma.

### Lining up: `even with`

`even with a` shares `a`'s horizontal center line and says nothing across. A side word in front lines that side up instead: `top even with a` puts this box's top on `a`'s top. A part after the target lines up with that part: `top even with a bottom`, `top even with a center`. A side on the other axis, `top even with a left`, names no one height and is refused.

To name the axis rather than a side, put `x` or `y` in front. `x even with a` shares `a`'s vertical center line, so this box's middle across is `a`'s middle across, and says nothing about height. `y even with a` says what the bare `even with a` says: the same height.

```
node a
node b  right of a  top even with a
node c  below a (gap: wide)
node d  right of c  even with c
```

A fraction of the way across a box is written fraction first: `top even with 3/4 down a` puts this box's top three quarters of the way down `a` (`1/4 up a` says the same). Across, `left even with 1/3 across a`, counted from the left unless `from right` follows.

`even with a and b` lines up with the region round both. An alignment takes no gap, since sharing a line leaves no distance, and `(gap: …)` on one is refused.

### Part against part

`center 12 right of a center` puts the two centers exactly 12 apart, the even steps of a timeline whose boxes differ in width. `top 3 below a bottom` is the same for edges. The direction means what it always means, so with nothing else said the box also sits level with `a`'s center. A placement naming parts must give its distance: `center right of a center` is refused ("say how far").

Two distances, one per axis, are accepted in any placement: `3 below and 2 right of a`, or `top-left 3 below and 2 right of a bottom-right`. A `left` or `right` that comes first may keep its `of`: `2 right of and 3 below a` is `2 right and 3 below a`.

**How far along the side it faces.** `right of server 3/4 down` puts the box the usual gap right of `server`, its middle level with a spot three quarters of the way down `server`'s right side. `down` and `up` run along a left or right side, `across` along a top or bottom one. A word that doesn't run along the side the direction faces is refused, listing the words that do.

### Each axis is stated once

A box's position across and its position up and down each come from exactly one statement. Pinning one edge positions the box; pinning two opposite edges, `top even with a  bottom even with c`, positions and sizes it, and counts as one statement. Refused by name:

- **Said twice.** Two statements on one axis, even where they happen to agree, so a file is never right by coincidence. A bare direction beside a pin doesn't count; see below.
- **Inside out.** Two pinned edges that would give a negative size.
- **Circular.** A box measured from something measured from it.
- **An axis left open.** `right of a  left of b` with nothing up and down: centering on one or the other would decide which row the box shares, so the error names the axis.

**A direction beside a pin on its own axis gives up its distance and keeps its side.** `below trx` says two things: underneath `trx`, lined up with it across, and one gap down. A pin says how far down instead:

```
node host.bin  below host.trx  top even with cat0  bottom even with nice
```

`bin` is under `trx` across, and runs from `cat0`'s top to `nice`'s bottom. The side still has to hold: if the pins put `bin` beside or above `trx`, that is refused. A distance written on the direction, `below host.trx (gap: wide)` or `2 below host.trx`, beside a pin is refused too, since the pin would overrule it.

**Opposite placements on one axis center the box between them**, at its own size: `node c  right of a  left of b  even with a` sits in the middle of the space `a` and `b` already leave. It doesn't move `a` or `b`. If the space is too narrow, `c` overlaps them and that is reported; to make room, state how far apart `a` and `b` are.

A target need not be written first, but there must be an order in which each box can be worked out from boxes already worked out.

### One anchor

Exactly one box in the file places itself, and every other is placed relative to it, directly or through others. Two unplaced boxes are refused by name. The anchor may be split between two boxes, one saying nothing across and the other nothing up and down: with `node a "A"  even with b.1` and `node b "B" right of a`, A says nothing across, and B, once its centering on A gives way, nothing up and down. Chaining, `b right of a` then `c right of b`, is the plain way to write a few in a row; `layout:` ([Containers](#containers)) is for "these, in a line, in written order". Place against neighbors rather than hanging many boxes off one small one: a gap from a small box says nothing about the large ones also hanging off it.

### A box goes where it is placed

Nothing moves a box but its own statements. A line's text doesn't widen a gap, an arrowhead doesn't, and a line ending on a side too short for it doesn't grow the box (that is reported as `crowded-edge-ends`). **Nothing pushes overlapping boxes apart**: two boxes whose placements put them on one spot are drawn there and reported as `node-overlap`. `overlap: allow` on a node says the overlap is meant.

Identical placements don't make a list. `node b right of a` and `node c right of a` put `b` and `c` on one spot, drawn and reported. A list is a container with a layout.

### Against a part of a node

A placement's target may be a part of a node, with one of three words, each taking one part of one thing:

| | |
|---|---|
| `inside hub top-right` | wholly within, against that part |
| `outside hub right` | wholly beyond it |
| `on hub bottom-left` | centered on it, straddling it; takes no gap |

```
node bob "Bob the builder" (inside top)  height: 7
node bob_link "bob.example.com" (size: small)  inside bob bottom-center  shape: none
node mark "!"  on bob top-right  shape: circle
```

*Inside* is the direction from the part toward the box's center, so `inside right` is `left of` that side and `inside top-right` is `below-left of` that corner. `inside hub center` and `inside hub text` are refused, having no inward direction. The inset for `inside` is a gap on the placement: `tight` against another node, the parent's padding against one's own parent. Saying `inside` or `on` states the overlap, so it isn't reported.

A direction and a part stay two vocabularies: `above-left of hub` is outside it, `inside hub top-left` is a point of it, and `above hub` could never mean "the top of hub". For several boxes, name the region round them and use its part.

## Points and regions

Anywhere the language wants a position, it takes the same points: a box placed at one, a line passing through one, a line ending at one, a text placed by one.

### The parts of a box

A box's parts are its `text`, its four sides `top`, `bottom`, `left` and `right`, and its nine points:

```
top-left      top-center      top-right
left-center   center          right-center
bottom-left   bottom-center   bottom-right
```

**A side is a segment and a point is a point.** Bare `top` is the whole side; `top-center` is the one point halfway along it, which is why every midpoint carries `-center`. Naming a side leaves the other axis free. On any shape but a box, a point is where the line from the shape's middle toward that point of its box meets the outline ([Sides](#the-body)): on a circle a corner is halfway between its two sides.

A part is written as the name, then the part: `b top`, `e bottom-left`, `hub text`.

### Points

- **Between two things.** `between a and b` is the center of the space between them: halfway between their facing sides, not their centers. `between a and b at 1/3` is a third of the way across, from `a`. It always joins exactly two things with `and`; `between a, b` is refused.
- **From two things.** `down from a and left from b` is where a line straight down from `a`'s center meets a line straight left from `b`'s. A line may start from a part (`down from a left`) or a point (`left from 1 above b top-left`); from a whole side, such as `up from c top`, it starts at the side's middle. The direction words also say which way the point lies from each box, and that is checked: lines that don't meet are refused. Either half may be `even with a` instead, the level line through `a`: `up from c and even with tall top` is straight above `c`, level with `tall`'s top. It says no way the point lies, so only the other half is checked.
- **Moved by a distance.** `2 below c bottom` is 2 units below `c`'s bottom. What is moved is a point or a side, so `2 below c` is refused, asking which. A moved side is still a side: `1 above tall top` works wherever `tall top` does. A named point moves the same way: `2 above over_c`. `c bottom + 2` is refused too, since `+` adds lengths and doesn't say up or down.
- **On a line.** `req start`, `req end`, `req at 1/3`, for a line's route and for placing a box ([Points on a line](#points-on-a-line)).

A box is placed at a point with `on`, and against one with a direction:

```
node a
node b  right of a (gap: wide)  below a
node c  on down from a and left from b  shape: circle
```

`c` sits under `a` and level with `b`.

### Named points and regions

```
point funnel  between c2 and api at 2/3
region trust  web top-left to db bottom-right
region slot   between left_rack and right_rack
```

A named point can be used by several things (`via: funnel`, `below funnel`), and moving it is one edit. A named point must come out as one point, so `point p  a bottom` (a whole side) is refused.

A region is the rectangle spanned by two points, in either order. `region r  between a and b` is the space between the two boxes: on an axis where they are apart, the gap; where they overlap, only the stretch they share. `(span: both)` stretches it across both boxes on the other axis. Once named, a region has every part a box has, so `via: r center`, `right of r` and `inside r top-left` need nothing new. `padding:` pushes its edges out.

A region bounds things without owning them: they keep their own parent, aren't moved by it, and may sit in several regions, and a region may span containers. That is what separates it from a container. A point is drawn as a dot and a region as a light tint with a quiet border, unless written as a [guide](#guides). A region's fill, the tint or one it states with `fill:`, is drawn at half opacity, so overlapping regions show both colors and a region never hides what it covers; `opacity: 1.0` makes it solid, and `opacity:` takes any amount from `0` to `1.0`.

```
node web  "Web"
node api  "API"  right of web
node db   "DB"   below api
region trust  web top-left to db bottom-right  padding: 1
```

### A point's and a region's text

A point or a region may have a text, quoted after its name, with a bracket like any text's.

**A point's text sits above its dot** unless its bracket says which way: `(below)`, `(left)`, `(right)`, or a corner, `(above-right)`, `(above-left)`, `(below-right)`, `(below-left)`. There is no target, since a point's text has nothing else to sit beside. A side centers the text on the dot; a corner puts the text's nearest corner off the dot diagonally. `gap:` is the distance from the dot, half a unit unless it says.

```
node a  "A"
node b  "B"  right of a (gap: 14)
point mid "halfway" (above-right, gap: 1)  between a and b
```

**A region's text takes a container title's words**: `inside`, `on` or `outside` a side, `align:` along it, and `gap:` for its distance from the region. With nothing said it sits above the region, outside it, centered. Inside, the region makes room for it, as a container does for its title: it grows a band on that side to hold the text, and widens if the text is wider. Nothing it spans moves, but its own edges do, so whatever is placed against that side of the region moves with them. `(center)` is refused, since a region holds nothing and its middle is whatever it covers.

```
node web  "Web"
node api  "API"  right of web
node db   "DB"   below api
region trust "trust boundary" (inside top, align: left)  web top-left to db bottom-right  padding: 1
```

Both start one step smaller than a box's text, as bare text does, and take `color:`, `size:`, `weight:`, `italic:`, `underline:`, `wrap:`, `align:` and `reads: up` or `down`.

## Containers

A node is a container when it has children, named with a dot. **A container is the bounding box of its children, plus padding.** The children are arranged in one of two ways, never by inference.

### By hand

With no `layout:`, a container follows the file's own rule: exactly one child is unplaced, the anchor, and every other child is placed relative to it or to other children. A second unplaced child is refused, naming `layout:` as the other answer.

```
node server "Server"
node server.web "web"
node server.db  "database"  below server.web
node server.cache "cache"  right of server.db
```

A container scopes names, not placement: a child may be placed against a box outside its container, and a box outside against a child. Here `bin` is as tall as a column of boxes outside `host`:

```
node host "host"
node host.trx
node host.bin  left even with host.trx  top even with cat0  bottom even with nice
node src  left of host.trx (gap: wide)
node cat0  below src
node nice  below cat0 (gap: 6)
```

When no child is unplaced and a child is placed against a box outside, the container is placed by what it holds: it goes wherever that puts the child, and it doesn't count as a box that says nothing about where it goes.

```
node abc
node lot  below abc (gap: 4)
node host "host"
node host.trx  right of abc (gap: 6)
node host.dog  right of lot (gap: 6)
```

A container placed by its own statement can't also be placed by a child against a box outside it on the same axis. Both would say where the container goes, so it is refused as placed twice, even when the two agree; keep one of them.

### By a stated layout

`layout: column` puts every child in a column, in written order, and `layout: row` in a row. `layout: grid` puts them in [rows and columns](#rows-and-columns-layout-grid).

```
node svc "Ingestion and enrichment pipeline"  layout: column (widths: match)
node svc.read  "read"
node svc.parse "parse and validate"
node svc.store "store"
```

One child of a laid-out container may be placed against a box outside it. That places the whole container, and the layout arranges the rest around that child. Here `svc` goes wherever it must for `parse` to sit right of `api`, with `read` above it and `store` below:

```
node api "API"
node svc "Ingestion"  layout: column
node svc.read  "read"
node svc.parse "parse and validate"  right of api
node svc.store "store"
```

A second placed child, a child placed against a sibling, and a child placed while the container places itself are each refused.

The layout's bracket takes:

| setting | says |
|---|---|
| `gap:` | the space between children; by default the same as the container's padding |
| `widths: match` | every child as wide as the widest |
| `widths: fill` | every child across the whole box; a column only |
| `align-children:` | how the children line up with each other: in a column `left`, `center` (the default) or `right`; in a row `top`, `center` or `bottom`; in a grid any of these, or a corner such as `top-left`, each child within its cell; in a venn, the two sets, `top`, `center` or `bottom` |
| `centers: 5 apart` | space the children by their centers, not their facing sides: the even ticks of a timeline; a column or a row only |
| `columns: 3`, `rows: 3` | how many across, or down; a grid only |

A deck's bracket takes only `step:`, `step-up:` and `step-left:`, and they belong only to a deck. `centers:` beside `gap:` is refused as said twice. `layout:` on a node with no children is refused. The bare `align:` in a layout is refused, naming `align-children:` and `gather-children:`, so `align:` means one thing everywhere: where along a side.

### Rows and columns: `layout: grid`

`layout: grid` puts the children in rows and columns, in written order, for a pile of things that would make too long a column:

```
node services ""  layout: grid (columns: 3)
node services.api     "API"
node services.auth    "Auth"
node services.billing "Billing"
node services.search  "Search"
node services.queue   "Queue"
```

| written | draws |
|---|---|
| `layout: grid` | as near square as the number of children allows, filled across: 8 make three columns, 10 make four |
| `(columns: 3)` | each child right of the last, and after three a new row |
| `(rows: 3)` | each child below the last, and after three a new column |
| `(columns: 3, rows: 2)` | filled across, and refused if there are more than six children |

Each column is as wide as its widest child and each row as tall as its tallest, and a smaller child is centered in its cell unless `align-children:` says otherwise. `widths: match` makes every child as wide as the widest in the whole grid. `gap:` is the space both between columns and between rows. `widths: fill` and `centers:` are refused, and so are `columns:` and `rows:` on any other layout.

### Two sets that overlap: `layout: venn`

A thing that belongs to two groups at once goes in the strip where they overlap. `layout: venn` takes exactly three children, in written order: the left set, the overlap, and the right set. Each keeps one parent and one dotted name, so the shared box is a child of the overlap.

```
node phases ""  layout: venn
node phases.design  "Design time"
node phases.both    ""
node phases.runtime "Runtime"

node phases.design.editor  "Editor"
node phases.both.template  "PDF template"
node phases.runtime.python "Python Lib"
```

Each set wraps its own children and the overlap's, and the two cross over the overlap. Inside each part, children are placed by hand as in any container, against their own siblings. Nothing lines boxes up across parts unless you say so: a part's anchor may be placed against a box in another part, up and down only, and its whole part moves to keep it there. `node phases.runtime.python "Python Lib"  even with phases.both.template` puts Python Lib level with the template, whatever else Runtime holds. Otherwise a shorter set is centered on the taller; `layout: venn (align-children: top)` (or `bottom`) lines the two sets up by their tops instead, as a row lines up its children. The same can be said on a set, `top even with phases.design` (or `bottom even with`) naming the other, which is the only placement a part may have; saying it both ways is refused. Either set may carry it, and either form is refused only when boxes placed across parts already decide where the sets sit. `layout: venn (heights: equal)` gives both sets the same top and bottom, each reaching as far as the other.

A set may also sit a distance lower or higher than the other: `top even with 6 below phases.design top` (or `bottom even with 2 above phases.design bottom`), the other set's same side moved, as any side can be. With `heights: equal` the two are then the same height, staggered by that much. When something inside the set is placed across parts, such as Python Lib `even with phases.both.template`, that decides where the contents go and the stagger places only the set's box, which still has to hold them; one that would cut into them is refused with how far. Across, each crossing border sits the set's padding from what is inside it and a normal gap from what is outside it; `layout: venn (gap: wide)` widens that gap, to make room for a line's text between parts.

The overlap has no border of its own. Its title follows every container's rule: drawn if it has one, nothing for `""`, and it sits centered at the top of the strip. The venn itself draws no box unless it states a fill or border. Each part gets a different fill unless it states one: the left set the theme's primary-subtle, the right its secondary-subtle, and the overlap the two laid over each other. A venn's sets crossing, and what is in the overlap sitting inside both, is never reported.

### A stack of cards: `layout: deck`

A stack of cards says "there are several of these and they are the same". `layout: deck` stacks its children, the first in front and each next one a step up and to the left behind it. When the cards are only texts, `cards:` lists them, front first:

```
node drives ""  layout: deck  cards: "Drive 1" "Drive 2" "Drive 3"
```

That is the same as writing each card as a child, which is how a card that holds anything is written, and then every card is, front first; `cards:` beside cards written out is refused, quoting them:

```
node drives ""  layout: deck
node drives.1 "Drive 1"  layout: column
node drives.1.backup "backup"
node drives.2 "Drive 2"
node drives.3 "Drive 3"
```

Each card sits 34px up and 34px to the left of the one in front. `layout: deck (step: …)` says how far instead, as a number in the file's unit or in pixels, such as `(step: 1)` or `(step: 16px)`. `step-up:` and `step-left:` say it for one direction, over `step:`:

```
node drives ""  layout: deck (step-up: 34px, step-left: 10px)  cards: "Drive 1" "Drive 2"
```

A card's text that the card in front covers is reported as `text-overlap`, naming the `step-up:` that shows it above that card and the `step-left:` that shows it beside. To stack cards closer than their text allows, leave the cards behind the front one without text:

```
node drives ""  layout: deck (step: 8px)  cards: "Drive" "" ""
```

A step of zero both ways, and `gap:` or `centers:` in a deck's bracket, are refused.

`cards:` names them `drives.1`, `drives.2` and on, so a line or a placement can name one card: `edge laptop -> drives.1` ends on the front card. `drives` itself is the whole stack: something placed beside, above or `even with` it measures from the stack, and a line to it ends on the stack's edge. Every card is as big as the biggest, a stated size included, and takes the front card's colors unless it states its own. A card's text sits at its top left, where it shows above the card in front, unless it says where. A card places nothing itself; the deck places it.

The deck draws nothing of its own: no outline, and nothing round its cards. A `fill:` or `border:` on it draws an outline, a padding away from the cards. Its title follows every container's rule, so it is titled with its name unless it says `""`, and it goes above the stack, centered across it, unless it says where. Cards stacked on each other are never reported as overlapping.

### Where the children sit

`gather-children:` on the box says where the group of its children sits when the box has spare room, from a stated size or a title wider than they are: against a side (`left`, `right`, `top`, `bottom`), in a corner (`top-left` and the others), or in the middle (`center`, the default). It works on any container, laid out or hand-placed; hand-placed children move as one piece.

```
node box "Services, gathered left"  gather-children: left  layout: column (align-children: right)
node box.a "a"
node box.b "a longer one"
```

That is a column with its right edges even, against the box's left side.

### A heading

A box may name one child as its heading, `heading: d1.head`, followed by the position words a title takes. The heading sits where the title would, the box makes room for it, and the other children are arranged under it. Use it for a group that is a title: an icon, a name and a version tag in a row.

```
node d1  heading: d1.head (inside top, align: left)  layout: column
node d1.head ""  shape: none  layout: row (gap: tight)
node d1.head.icon  icon: monitor
node d1.head.name  "Desktop 1" (size: normal)  shape: none
node d1.files "shared folder"
```

The heading child places nothing itself and isn't the anchor. Refused by name: a quoted text beside `heading:` (two headings), a heading that isn't a direct child, and a placement on the heading child.

### Joined to the text

`join-with: a` makes a node and `a` one unit for positioning. The node's placements still say where it sits against `a`; the join says the two move together wherever something places `a`.

```
node tall "Top"  height: 8
node tall.disk  icon: hard-drive  1 right of tall text  top even with tall text  join-with: tall text
```

A unit that includes a box's text is placed by the text's position words: on a leaf it is centered as a pair, on a container it takes the title's place. Joins chain. In a container whose title its side words place and which has an unplaced child, a child placed only against the text, or against what is joined to it, is joined without saying so: `node d1.nw "3"  right of d1 text  even with d1 text` goes with the title. The box then holds two groups nothing relates, each fully stated; if they land on each other, that is reported as an overlap. `a` must be something one of the node's placements is against, and must be its own container's text or a sibling. A node joined to the text may be placed only against the text and what is joined to it. A box whose every child is joined to its text draws as a leaf. `badge:` is the short form.

### Against its own parent

A child placed against its parent's side or corner, `inside server right` or `inside server top-left`, is placed against the finished box and never grows it. That holds one axis at a time: `node c.j "j"  right of c.k  inside c top` is beside `c.k` across, so the box holds it across, and against the box's top down. A corner and a sibling saying the same axis, `inside c top-right  right of c.k`, are refused: the error offers `right of c.k  inside c top` and `inside c top-right  stays right of c.k` (below). If it covers something, that is reported. So is a child the box has no room for in that corner, such as a two-line picture in the corner of a box one line tall, as `node-overflow`; the box doesn't grow to fit it, since a box only just tall enough would put it level with the middle, not in the corner. To make the box hold something, place it relative to the other children, or keep it in the corner and clear of them with `stays`. Something the box holds may not be placed against a thing on its own side or corner, since the box would then depend on itself; that is refused.

**`stays` keeps a child clear of the rest of its box.** A picture in the corner of a box its children size can land on one of them. `stays above`, `stays below`, `stays left of` and `stays right of` say which way to keep clear:

```
node laptop "Laptop" (inside top, align: left)
node laptop.docs "Documents"
node laptop.photos "Photos"  right of laptop.docs
node laptop.mark  icon: laptop  inside laptop top-right  stays above laptop.photos
```

The laptop is still in the corner; `stays` never says where something goes. It says the laptop is at least the usual gap above Photos, and when it isn't, the box makes room: everything else it holds moves down together, so no gap a placement states changes, and the box grows by just enough. `(gap: wide)` or a number after the target asks for a different distance. Beside the box's own text, `stays right of drive text`, the box widens until the picture clears the text.

A limit relates two things in one box that nothing else ties together: a child placed against the box's side or corner and another child, or the box's text; two children in different corners; something beside the text and the children below it. Between two children placed against each other, or across boxes, every distance is already stated, so a limit there is refused. So is one the box can't meet by growing, such as `inside laptop bottom-right  stays above laptop.photos`, and one a stated size leaves no room for.

A title inside the border counts as content, so the box makes room for it. So does anything placed against the text. A title outside the border hangs off the box and doesn't count.

### Invisible containers

`shape: none` on a container draws no box: its edges are a tight bounding box round the children, with no padding, and anything outside can be placed against the group as one shape. Its text, if it has one, is a bare heading over the children. `node a "" shape: none` is a pure group.

```
node cluster ""  shape: none
node cluster.hub "Cloud sync"
node cluster.desktop1 "Desktop 1"  above-left of cluster.hub (gap: tight)
node cluster.laptop1  "Laptop 1"   below-left of cluster.hub (gap: tight)

node server "Home Server"  left of cluster (gap: wide)
```

`server` clears the whole cluster. Placed `left of cluster.hub`, it would only clear the hub. A [guide](#guides) node does the same and can be shown while you work.

## Sizes

A box is sized from its contents unless a size is stated, with `width:` and `height:`. A stated size is a measurement, or two pinned edges ([Each axis is stated once](#each-axis-is-stated-once)).

- **A number**, in the file's unit: `width: 30`.
- **Another box's measurement**: `height: group height`, or `height: group` for the same dimension. A box's own other dimension is the bare word: `height: 0.75 width`.
- **Scaled and added**: `height: 0.5 group height`, `height: a + b + c`, `height: group + 2`, `height: 1.25 (a + b + c)`. Multiplication before addition; parentheses only group. `*` is refused, pointing to the bare form.
- **The larger or smaller of two**: `height: larger of a and b`, `smaller of a and b`.
- **A span**: `height: a top to c bottom`.
- **Limits**, each its own key: `min-width:`, `max-width:`, `min-height:`, `max-height:`.

```
node menu "Menu"  layout: column
node menu.a "Home"
node menu.b "Settings"
node menu.c "Sign out"
node panel "Content"  right of menu  height: menu  width: 2 menu width
```

`group.height` is refused, since the dot names a child. A bracket of limits, `height: group (at most: 30)`, is refused, pointing to `max-height:`. A text that needs more room than a stated size gives is drawn as it is and reported as `text-overflow`; nothing grows a box to fit its text once its size is stated.

## A node's text

### Its bracket

Everything a text says about itself goes in brackets right after it:

```
node aside "Written nightly." (size: small, wrap: 30)  shape: none
```

| setting | takes |
|---|---|
| `color` | a color or a theme color |
| `size` | `small`, `normal` or `large`; a multiple of normal (`1.2`); or pixels (`16px`) |
| `weight` | `bold` or `normal` |
| `italic` | `on` or `off` |
| `underline` | `on` or `off` |
| `wrap` | a count of characters to fold at, on top of ` / ` |
| `align` | how the text's own lines range: `left`, `center`, `right`, or where along a side for a title (below) |
| `fill` | on a `flow-collate` only, the patch behind its text: a color, or `none` |

`small` is 21/25 of normal and `large` the same step the other way. The names are preferred: bundled into a style, a size says *why* one text is smaller. `wrap:` is a character count, not a distance: it is how a text is made narrow and tall to sit beside something.

Bold, italic and underlined text take no more room than plain text, so like a color they never move anything.

```
node shape "Shape" (italic: on)  shape: table
```

A style has no text of its own, so it hangs the bracket off a key: `style aside  text: (size: small, color: theme-muted)`. On a node or an edge, `text:` is refused: the bracket goes after the text.

### Where it sits

A leaf's text is centered unless its bracket says otherwise. A container's title sits against a side, said with `inside`, `on` or `outside` and the side:

| written | the title sits |
|---|---|
| `(inside top)` | along the top inside the border; the default |
| `(on top)` | on the border line, breaking it, like a form's legend |
| `(outside top)` | just above the border |
| `(center)` | in the middle of the box, as a leaf's does |

`align:` then says where along the side, and how the title's own lines range: on a top or bottom side `left`, `center` (the default) or `right`; on a left or right side `top`, `center` or `bottom`. A word that doesn't fit the side is refused, listing the three that do. The same words work on a leaf with room to spare: `node t "A tall box" (inside top)  height: 20`.

```
node hub "Hub" (inside top, align: left)  layout: row
node hub.a
node hub.b
node legend "Legend" (on top)  right of hub
node legend.a "solid: synced"  shape: none
```

**A title may be placed against the box's own children**, with any placement a child takes, the box implied: `(right even with r.d, top even with r.a)` puts the title in the top-right corner beside `r.a`, with no row of its own. A side word places the title across the side, and `align:` or a placement places it along; two words for one direction are refused. Opposite placements center the title between them, as they center a box: `(right of r.a  left of r.b, even with r.a)` sits it in the middle of the gap the two leave. A direction nothing states takes the default, `inside top` and `align: center`.

```
node r "Deployment" (right even with r.d, top even with r.a)
node r.a "north-west"
node r.d "south-east"  below-right of r.a
```

**`reads: up` and `reads: down`** turn a node's text a quarter turn, on a leaf or a title. A turned title on a left or right side takes a column one line wide rather than one word wide. The side and `align:` words still name directions on the page, so `(outside left, reads: up, align: top)` is a turned title against the upper end of the box's left side.

```
node rack "Rack 1" (inside left, reads: up)  layout: column
node rack.a "web-1"
node rack.b "web-2"
```

`at:` on a node's text is refused by name, quoting the side form, or for `at: center`, quoting `(center)` on a container and saying to write nothing on a leaf.

### Markup

A stretch of text can borrow a style's text color, size, weight, italic and underline:

```
style dim  text: (color: theme-muted, size: small)
node files "shared folder / [dim]synced[/dim]"

style static  text: (underline: on)
node order "Order"  shape: table
node order.make "[static]create() : Order[/static]"
```

The opener names a style, never a color, so the marked words borrow a meaning the file already has. A name no style answers to is refused, and so is a style that says none of those five. A marked stretch takes what its style says over what its text says, so `italic: off` in a style sets words upright inside an italic text.

**A line is as tall as its largest text.** A line that is all small is spaced as a small line, so the box is shorter. A small stretch mid-line, `"3 [dim]files[/dim] waiting"`, sits on the same baseline as the words around it, and the line keeps the normal spacing. With `wrap:`, a small character counts as less than a whole one, by the ratio of the two sizes. The closer repeats the name, so a mismatched close is refused by name. Marks don't nest, and a mark may cross a line break. A bare `[` is an error; write `\[` for a literal one.

## Lines

```
edge [<name>] <from> <arrow> <to> ["<text>" [(<text settings>)] ...] [<attribute>] ...
```

### The ends and their marks

```
edge a -> b       // an arrow at b
edge a <- b       // an arrow at a
edge a <-> b      // one at each end
edge a -- b       // a plain line
```

The arrow is a mark, a shaft, a mark. The shaft is `-` or `--`, and either mark may be left off. A mark is a word, or a glyph standing for one:

| mark | draws | glyph |
|---|---|---|
| `arrow` | a filled arrowhead | `>` on the right, `<` on the left |
| `oarrow` | an outlined arrowhead | `\|>` on the right, `<\|` on the left |
| `vee` | an open arrowhead: two strokes, no back | |
| `dot` | a filled circle | `*` |
| `odot` | an outlined circle | `o` |
| `diamond` | a filled diamond | |
| `odiamond` | an outlined diamond | |
| `bar` | a stroke across the line | `\|` |
| `erd-one` | exactly one: two bars | |
| `erd-zero-or-one` | zero or one: a circle and a bar | |
| `erd-one-or-many` | one or many: a bar and a crow's foot | |
| `erd-zero-or-many` | zero or many: a circle and a crow's foot | |
| `none` | nothing | |

The `o` prefix means outlined. The `erd-` marks are crow's-foot notation for a database diagram, each a pair of marks, the most it can be nearest the box and the least just inside it: `edge users [erd-one] -- [erd-zero-or-many] orders`. `o-->`, `odot--arrow`, `(odot)--(arrow)` and `[odot] -- [arrow]` are one picture. A mark must touch the shaft or be bracketed, since `edge a -- dot b` reads like a line to a node named `dot`.

`from-mark:` and `to-mark:` say the same one end at a time, which is how a style carries marks. **An end with nothing written is open, not empty**: a style may fill it, and `none` says "nothing here, whatever the style says". **A mark written in the arrow is final**: the line's own `to-mark:` may repeat it but not contradict it.

```
style inherits  to-mark: oarrow
node animal
node dog  below-left of animal
node cat  below-right of animal
edge dog -- animal  style: inherits
edge cat -- animal  style: inherits
```

**Writing order decides which end is which, never the arrow.** `a <- b` draws what `b -> a` draws, but `a` is the subject: `from:` is always the first name's end and `to:` the second's, and a text's fractions count from the first name.

**A line may be named** by a word before its ends: `edge req client -> api`. Other lines can then end on it, pass along it, or be drawn behind it.

**Each end is one name**: a box, a line, or a named point or region. `from:` and `to:` say where on it. The word before the ends, if there is one, is always the line's name, so `edge req end -> client` is a line named `req` from `end` to `client`.

```
node c
node d  right of c (gap: wide)
point a  2 below c bottom-center
point b  2 above d top-center
region pair  c top-left to d bottom-right
guide edge rail a -> b
edge c -> d  via: rail
edge pair -> a
```

**An end at a named point is exactly on it.** A point has no sides, so `from:` or `to:` on that end is refused; the line heads out toward its far end, along the axis facing it, as a side would. Several lines at one point meet there, and the arrowhead or dot sits on the point, as on another line. **An end at a region is an end at a box** the size of the region: sides, spreading and every `from:` and `to:` work as on a node.

### Where a line ends

`from:` and `to:` name a side: `edge a -> b  from: right  to: top`. The line heads straight out of that side, or straight into it. Where a side is needed and none is named, it is the side facing the other box: top and bottom for boxes sharing a stretch across, left and right for boxes sharing a stretch up and down, and for boxes placed diagonally the side the line between their centers crosses. A box and one inside it face each other with no side, so a line between them must name one.

**An end may name a point instead of a side.** `from: bottom-center` leaves from that one point, any of the nine; several ends naming one point meet there. A point along a side is written side first, then how far: `to: left 3/4 down`, `to: left 1/4 up`, `to: bottom 1/4 across`, `to: bottom 1/4 across from right`.

A square or curved line heading out of a bare corner takes whichever way gives fewer bends. To get the other, name the corner as part of a side (`from: bottom 1/1 across`), which sets the heading. Where both ways bend equally the line is refused, quoting both forms.

`from: center` aims from the box's center at the far end and starts where that aim crosses the outline, so the start slides round the box as the far end moves.

**An end may be even with another thing.** `from: right, even with cat1` is on the right side, level with `cat1`'s center; on a top or bottom side it is at `cat1`'s place across. The line heads straight out of the side, as with a bare side. The thing is anything a placement's `even with` takes: a box, a part of one (`even with cat1 top`), a fraction (`even with 3/4 down cat1`), a named point, or several (`even with a and b`, the middle of the region round them). Where that height misses the side, the end is refused, never bent. It already says where along the side, so a fraction or `, right of z` written with it is refused as saying it twice. With `straight right` it says where the line leaves from (below).

```
node bin  height: 12
node a  left of bin  top even with bin
node b  below a (gap: tight)
node engine  right of bin  even with bin  height: 12
edge a -> bin  straight right
edge b -> bin  straight right
edge bin -> engine  from: right, even with a  to: left, even with a
edge bin -> engine  from: right, even with b  to: left, even with b
```

**Several ends on one side spread evenly**, ordered by where each far box sits along the side: on a top side, the line from the leftmost box takes the leftmost slot. A line states its own place among the others with `to: top, right of z` or `from: top, right of z`, where `z` is a named line on that side; on a left or right side the words are `above` and `below`. Places stated against each other form one chain, whatever order they are written in, and a loop of them is refused. Or the box lists the whole order once, in reading order, top to bottom on a left or right side and left to right on a top or bottom one:

```
node a  right-edge-order: ae, ad, ac
edge ae a -> e  from: right
edge ad a -> d  from: right
edge ac a -> c  from: right
```

The list names every line spreading on that side, so a line left off, a name that isn't there, a line stating its own place as well, or an end pinned on that side is refused. The keys are `top-edge-order:`, `bottom-edge-order:`, `left-edge-order:` and `right-edge-order:`, written on the node itself. An end pinned to a point, or even with something, splits the side, so the others spread on either side of it.

**An end may be on another line.** `edge audit -> req` ends on the line `req`, at its middle, and `to: at 1/3` a third of the way along it. An end may also start where another line meets the same box: on a line out of `api`, `from: req end` leaves from the point where `req` ends on `api`; naming a box the line doesn't start at is refused. Lines ending on lines must be drawable in some order, so a loop of them is refused.

**A line may go from a box back to itself**, as a loop round one of its sides: `edge job -> job  from: left  to: right  via: job top  line: (path: square)` leaves the left side, runs over the top and comes back into the right side. With no sides named, a square or curved line to itself leaves and comes back into the right side, its two ends sharing it: `edge job -> job  line: (path: square)` is a small loop off the right. A straight line to itself is drawn when its two ends name different sides: `edge job -> job  from: bottom  to: left` cuts across the box's corner, and is reported as running through its own box. With a side left unnamed, the same side named at both ends, or `center` at either end, it is refused, quoting the loop.

**A line may leave straight one way and stop at what it meets.** `edge d1 -- bus  straight down` ends where the line straight down from `d1`'s center meets `bus`. A miss is refused, never bent. This is also how a line runs level: `straight right` leaves at its own height. **`from:` may name another spot on the side it leaves from**, and the line leaves from there instead of the middle: `edge bin -> engine  from: right 1/4 down  straight right` runs level a quarter of the way down `bin`. A `from:` on any other side is refused, since the line couldn't leave it that way, and so is a `to:`, since `straight` already says where the line ends. The longer form names any box or named point or region: `to: down from z3`, or `from: left from bin` to take the height from the far end.

```
node bus "bus"  width: 40
node d1  above bus (gap: wide)
node d2  right of d1  even with d1
edge d1 -- bus  straight down
edge d2 -- bus  straight down
```

### A line is straight until told

`edge a -> c` with nothing else said is one straight segment between the two boxes, clipped at their borders, through whatever is in between. **Nothing is avoided**: a line through a box it doesn't connect is drawn over it and reported as `edge-node-overlap`. Its shape and its waypoints are how the file says otherwise, and each has one fixed meaning that never looks at the rest of the diagram.

`line: (path: straight)` is the default; `square` and `curved` are opt-in.

**A square line's route is read off its own two boxes and sides.** It has one free leg, which runs halfway between the boxes. Where both ends face the same way, it runs a step-out beyond the farther side. Where the ends face away from each other, each steps out and the line crosses halfway between the boxes the other way; if the boxes overlap that way there is no gap to cross, so the line runs through both and the finding names the fix, `via: a top` or `via: a bottom`. At right angles it is one corner where it can be, and otherwise goes round.

- `turn: 1/3` in the line's bracket moves the free leg a third of the way across, from the start's box. Without it, halfway.
- `step-out:` is the short first and last leg, `normal` by default: `line: (path: square, step-out: tight)`.

**A curved line follows what the file states exactly, and between two stated things it is one free sweep.** Its ends, waypoints and runs along sides are kept as written; from one to the next it is a single curve that leaves the way the line travels there and arrives the way it travels at the next. Where nothing is stated it takes the short way, over a box if one is in it, and that is reported. `curve: strong`, `normal` or `subtle` says how widely it swings. `turn:` on a curved line is a stated thing: the line passes the point where the square line's free leg would be, so the sweep becomes two.

A `turn:` that places nothing on the line it is written on is refused; from a style or `default edge` it is ignored where it can't apply.

```
node a
node b  below-right of a (gap: wide)
edge a -> b  from: right  to: left  line: (path: square)
edge a -> b  from: bottom  to: top  line: (path: curved)
```

### Waypoints

`via:` lists the places a line passes, in order:

```
node a
node b  right of a
node c  right of b
edge a -> c  from: top  to: top  via: b top
```

- **A bare part means just outside it**, a `tight` gap away. `via: b top` runs along `b`'s top from end to end, nearer end first. `via: b top (gap: wide)` sets the distance; `via: on b top` is on the border and `via: inside b top` just inside it. `via: outside b top` is refused: outside is already what `via:` means.
- **A point is one spot**: `via: b top-center`, `via: server right 3/4 down`.
- **A box's name goes through its center**: `via: proxy`.
- **Any point**: `between c and d at 1/3`, `down from a and left from b`, a named point, `req at 1/3`.
- **Through a region**: `via: through slot horizontal` runs from the region's left edge to its right. The axis is always written.
- **Alongside a named leg**: `via: above thru (gap: tight)` runs the whole length of `thru`, a tight gap above it. The side is required.

On a square line, the stretch between each pair of neighboring stops is shaped as a line between two boxes is, with one free leg; `turn:` sets all of them. A curved line sweeps from stop to stop.

**A point and a gap are different stops.** `via: between b.1 and b.2` is a point: the line goes exactly there. To cross a gap like a doorway, run through the pair's region: `region slot  between b.1 and b.2`, then `via: through slot horizontal`.

Lines through one point pinch there; they are never spread on their own. `at 1/3` and `at 2/3` part them, or a [bundle](#bundles) runs them side by side.

### Legs

Legs are named in the `via:` list: `via: leg climb, leg over_b b top, leg descent` names the three legs of a line from `a` over `b` to `c`. A `leg` entry with a place names the run along it; one without names the stretch between its neighbors. A leg's own settings go in its bracket after its name, `leg out (path: square, turn: 1/3)`, and a stop's after the stop. Legs are never counted, so adding a stop renames nothing. `leg` is required, since a bare word in `via:` is a box.

### Points on a line

A line named `req` has parts. `req start` and `req end` are where it was written to start and end. `req at 1/3` is a third of the way along it, bends included. `req b top` is `req` where it runs along `b`'s top. A named leg works anywhere a line does: `climb at 1/3`. A reference that matches two runs is refused, pointing to a `leg` name.

**A box may be placed against a line**: on or against one of its points, or against one of its texts.

```
node api "API"
node user "User"  right of api (gap: 30)
edge req api -> user  "sends email" (name: sent, at: 2/3)
node mail  icon: mail  above sent
node clock  icon: clock  on req at 1/5
point mid  req at 2/5
```

`req text` is the line's text when it has exactly one; a line with several names the one meant with `(name: sent)`, and a box is placed against `sent`. A box `on` a line hides the line under it, and the overlap is not reported. The line is drawn first and the box placed against it, so other lines may end on that box, and other boxes may be placed against it. A line that ends on the box, or on anything placed against it, can't be drawn first, and is refused. A line named as if it were a box (`above req`) is refused, naming its points, and so is a point along a box (`on a at 1/2`).

### Copies fan out

Copies are lines with the same two boxes on the same sides, in either direction, with nothing stated about their path. Texts and colors don't count, so a request and its response are copies. Copies are drawn as one shape, each shifted sideways from it by a fixed step like lanes on a road, so they never cross. Straight copies with no side named run parallel, a `tight` gap apart, each end landing where its lane meets the border. A line that says anything about where it goes is no longer a copy, and is drawn as written: a stated landing (`to: top, right of z`), a place in a side's `right-edge-order:` list, or a `step-out:` or `turn:` in its own bracket. That is how to override the fan. A `step-out:` or `turn:` from `default edge` or a style says the same for every line, so copies sharing it still fan, each taking it from the first.

```
node client
node api  right of client (gap: wide)
edge client -> api  "request"
edge api -> client  "response"
```

### Bundles

A bundle is a path several lines share. `bundle trunk  via: through slot horizontal` is built like a line with no ends, and a member joins with `via: trunk`, running its whole length.

```
node app1 "App 1"
node app2 "App 2"  below app1 (gap: wide)
node web "Web"  right of app1 (gap: 12)
node db "DB"  below web (gap: wide)
guide region slot  between web and db
node hub  right of slot (gap: 12)
bundle trunk  via: through slot horizontal
edge app1 -> hub  via: trunk
edge app2 -> hub  via: trunk
```

The two lines meet the gap between Web and DB, run through it side by side, and leave it together into the hub.

Its arrangement is `layout:`:

| layout | draws |
|---|---|
| `parallel` (the default) | members side by side a gap apart, `tight` unless the bracket says, so adding one widens the strip |
| `collapsed` | a bus: members merge onto the path at its start and split at its end, and the shared stretch is drawn once |
| `fan` | only on a bundle between two boxes: one curve each, widest apart at the middle |

**A parallel bundle holds one order**, so members never cross inside it. Either the bundle states it, `order: y, z, x`, listing every member by name, or members take written order and one places itself with `via: trunk (after: z)` or `(before: z)`. The two don't mix.

**A bundle may name two boxes instead of a path**: `bundle calls  a -> b  layout: fan` is the direct way between them, for copies of one line. Members must join those two boxes; `from:`, `to:` and `path:` on a member are refused, since the bundle says where its lines land.

**A bundle between two boxes can say how it gets there, as a line does**, with `from:`, `to:` and `line: (path: …)`, and `turn:` and `step-out:` in the same bracket:

```
node web "Web tier"
node ops "Ops"  below web (gap: 6)  right of web (gap: 4)
bundle logs  web -> ops  from: bottom  to: top  line: (path: square)
edge web -> ops  via: logs
edge web -> ops  via: logs
edge web -> ops  via: logs
```

The bundle's middle is routed as one line from Web's bottom to Ops's top would be. Each member runs its own lane beside it and lands where its lane meets the box, so the three leave Web side by side and arrive at Ops the same way. Where a side is too short to take the lanes at their gap, they draw closer all the way. `from:` and `to:` name a side or a point on it; `layout: fan` keeps to the direct way and is refused with any of these.

A parallel bundle's path is drawn only with guides; a collapsed one is drawn, styled with the line's own keys. A member joining or leaving partway is not built.

### A line from each child

`edge each child of a -> b` is one line from each direct child of `a` into `b`, and stays true as children are added; `a -> each child of b` likewise. Both ends is refused: pairing the children of two containers has no order to go by.

### Lines to several ends

`edge a -> b, c, d` is one line from `a` to each of `b`, `c` and `d`; `b, c and d -> a` likewise into `a`. Everything after the ends applies to every line, so `from: right-center` sends all three out of one point, to fan from there:

```
edge a -> b, c, d  from: right-center  to: left
```

Lines one statement draws share their way on purpose, so a stretch they share isn't reported as `edge-overlap`; three separate statements naming the same point are. A text is drawn once, on the line to the first name, so `"fan" (at: start)` labels the group where its lines leave together. A list on both ends is refused, for the same reason as `each child of` on both, and so is a name, which belongs to one line.

### Crossings

Where two lines cross, the later-written one is drawn on top and jumps the earlier: `crossing: gap` (the default, a short break), `arc`, `square` or `none`, on the later line. A line never jumps within reach of its own ends. Lines are drawn over boxes. [`depth:`](#drawing-order) changes either.

### The line's bracket

Everything about the line goes in its bracket, on an edge, a style or `default edge`:

```
edge web -> api  line: (color: #d2904e, path: square, corners: rounded, thickness: thick)
```

| property | takes |
|---|---|
| `color` | a color |
| `path` | `straight` (the default), `square`, `curved` |
| `corners` | `sharp` (the default), `rounded`; wherever a line has corners |
| `crossing` | `gap` (the default), `arc`, `square`, `none` |
| `pattern` | `solid` (the default), `dashed`, `dotted`, `dash-dot`; measured in thicknesses |
| `thickness` | `thin`, `normal` (the default), `thick`, a multiple of normal, or pixels (`3px`) |
| `curve` | `strong`, `normal` (the default), `subtle`; curved lines only |
| `turn` | a fraction; square and curved lines only |
| `step-out` | a distance; square and curved lines only |

`line: red` is short for `line: (color: red)`. `line: square` is refused with the bracket it meant. `corners: rounded` on a curved line is refused; from a style it lands only on lines with corners. A thick line's arrowhead grows with it, and that changes only its own drawing.

## A line's text

```
edge user -> order  "1" (at: start)  "places"  "many" (at: end)
```

A line may carry several texts, one after another, each with its own bracket. **With nothing said, a text sits at the middle of its line**, on it, with the line broken behind it. Several unplaced texts spread evenly in written order (one at the middle, three at a quarter, a half and three quarters), and placed ones cut the line into stretches: an unplaced text spreads within the stretch between the placed texts written either side of it. So write a line's texts in the order they run along it.

**Along the line:**

- `(at: 1/4)`: a fraction along the whole line, bends included, from the first name written.
- `(on: rise, at: 1/3)`: on one named leg, a fraction along it.
- `(on: longest level)`: on the line's longest piece that runs left to right, at its middle. The way to move a text off a corner. Refused on a line with no level piece.
- `(at: start)`, `(at: end)`: near an end, clear of its mark, however long the line is.

**By a box:**

- `(straight right from c)`: where a line straight right from `c`'s center first meets this line.
- `(above s1)`: just above `s1` and centered on it, as a box placed `above s1` would be, off the line if need be. A distance goes in front, as a box writes it: `(2 above s1)`. `below`, `left of` and `right of` likewise.
- `(above s1, on the line)`: stays on the line, where it first reaches that height. `gap:` sets how far above.

**Beside the line:** `(right of edge)`, `(left of edge)`, `(above edge)`, `(below edge)` move the text out the stated way until it is clear of the part of the line it landed on.

How far it moves can be said in front:

- `(at: 4/5, 1 above edge)`: one unit up from where it would sit on the line. If that is short of clear, the text still crosses the line and hides it there.
- `(at: 4/5, 1/2 clear above edge)`: half of the move that would clear the line. Any fraction or number works, `3/4 clear` or `1.5 clear`.
- `(at: 4/5, clear above edge)`: all the way clear, the same as `above edge`.

A distance is a number, `0.5 above edge`; `1/2 above edge` is refused, naming both forms. `edge-gap:` beside a distance is refused as said twice.

**Lined up with a box on one axis:** `(left even with a right)` puts the left edge of the patch behind the text at `a`'s right side, and leaves its height where it would otherwise sit; `(x even with mid1)` centers the text across on `mid1`. Any `even with` a box takes works, one per axis, and the other axis comes from the line. On a level stretch it slides the text along the line; on an upright one, it moves the text off the line sideways. With a relation that already says the same axis, such as `right of edge`, it is refused. Separate it from the bracket's next item with a comma.

**Which way it reads:** `reads: up` and `reads: down` turn it a quarter turn; `reads: along` takes the line's angle where it sits, never upside down.

`gap:` is the distance from the box for `at: start`, `at: end` and the box relations; `edge-gap:` the distance past clear for a text beside it, and part of the move that `1/2 clear` takes a fraction of. Each defaults to half a unit, written in the text's own bracket.

```
node a
node b  right of a (gap: 16)
edge a -> b  "1" (at: start)  "calls" (above edge)  "n" (at: end)
```

**The line is broken behind its text** by a patch the color of whatever is drawn under the text's middle: the page, a container's fill, or a region's tint over it. The text's bracket can say otherwise, in a box's words: `fill:` is the patch's color, `none` for no patch, and `padding:` the room it leaves round the text, all round. By default it reaches a little past the words either side and not at all above or below.

```
node a
node b  right of a (gap: 16)
edge a -> b  "beside" (above edge, fill: none)  "boxed" (at: 3/4, fill: theme-fill, padding: 0.5)
```

### Icons on a line

An icon is a label too: `icon mail`, written among the texts, with a bracket taking every placement a text's does. With nothing said it sits at the middle of the line, and the line is broken behind it. It is two lines of text tall at the size a text on the line would be, and takes the line's color when the line or its bracket states one.

```
node api "API"
node mailer "Mailer"  right of api (gap: 16)
edge api -> mailer  icon mail (at: 1/4, above edge)  "queued" (at: 3/4)
```

A text may be named in its bracket, `(name: sent)`, and another label on the same line placed against it with `above`, `below`, `left of` or `right of`. It goes wherever that text goes, and takes no share of the spread along the line. `gap:` is the distance from the text, one unit by default.

```
node api "API"
node user "User"  right of api (gap: 24)
edge api -> user  "sends email" (name: sent)  icon mail (left of sent)
```

`badge:` is the short way to put an icon right of a text, one unit away, the two placed as one unit as a box's badge is: `above edge`, `at: start` and the rest measure the words and the picture together.

```
node api "API"
node user "User"  right of api (gap: 16)
edge api -> user  "sends email" (badge: mail)
```

A label placed against another that also says where along the line it sits is refused, as are two labels with one name, labels placed against each other in a circle, and a badge on an icon.

**A text never moves anything.** The line is drawn first and each text is measured on it. Texts that overlap are drawn and reported as `text-overlap`. A line's text takes the line's color unless its bracket says otherwise. `align:` in a line text's bracket is refused, pointing to the placement words.

## Guides

`guide` as the first word makes a `node`, `edge`, `point` or `region` reference-only:

```
node a
node b  right of a (gap: wide)
guide point funnel  between a and b
guide region slot  a top-left to b bottom-right
guide node column ""  below a  width: 10  height: 20
```

**A guide does everything its kind does except draw.** It places things, holds children, is placed against, and shapes the lines through it. A `guide node` container's children are drawn; only its box and title aren't. That gives a reserved empty space, a column to align against, or a group with no outline.

Guides are shown by whoever renders the file, not by the file: `--guides` on the command line, the Guides switch in Settings on the page and in the playground. A file that explains its own construction, such as a tutorial, may say `diagram  guides: show`. Shown guides are dashed, in the theme's secondary color, and unfilled. Their look changes per kind with `default guide node`, `default guide edge`, `default guide point` and `default guide region`; a bare `default guide` is refused, listing the four.

A container styled with no border is different: the same picture with guides hidden, but showing guides never reveals it. A guide box draws nothing, so it is left out of the overlap and overflow findings.

## Drawing order

The default order: a container before its own children, boxes before lines, an earlier line before a later one. A drawn region goes in front of every box except the ones it names, which it goes behind with everything inside them. Points are drawn last.

`depth: behind b` or `depth: in front of req` moves one thing to just behind or in front of another, and moves nothing else. A leg's name limits it to the crossings on that leg. A box moves with everything inside it. A contradiction needs a cycle, and the cycle is in the file, so it is refused naming both statements: `depth: behind a, in front of a.api`, or two things each behind the other. A style may not carry `depth:`.

## Appearance

### A color names the part it colors

| key | colors | on |
|---|---|---|
| `fill` | the inside of the outline | a box |
| `border` | the outline | a box |
| `(color: …)` after a text | the text | any node, an edge; `text: (color: …)` in a style or default |
| `line` | the line and its end marks | an edge |

A key means one thing everywhere, so it can be wrong: `border:` on a node with no outline is refused, and the error lists what that kind has. A color is written as the viewer receives it: a hex value, any CSS color, or a theme color. There is no list of color words: `green` works because it is a CSS color. A quoted color is refused, and so is a hex value without its `#`. `none` means the part isn't painted: `fill: none`.

**Changing a color never moves anything.** Size is different: a bigger text or a thicker line takes more room.

### A border's bracket

```
node host "Host"  border: (color: #d2904e, thickness: thick)
```

`border: red` is short for `border: (color: red)`. `thickness:` takes `thin`, `normal` (the default), `thick`, a multiple of normal such as `3`, or pixels such as `4px`; `border: thick` is refused with the bracket it meant. A thick border is drawn inside the box's outline and the box grows by the extra, so its padding is still measured from the inside of the stroke, a gap to its neighbor from the outside, and a line still ends on its outer edge. A stated `width:` or `height:` is the outside of the box, stroke included. A region's border is drawn inside the edge its points state, and the region doesn't grow.

### Styles

```
style backup  border: #d2904e  line: #d2904e
node mirror "shared folder / mirror"  style: backup
node nas "NAS"  right of mirror
edge mirror -> nas  style: backup
```

A style is a named bundle of appearance, worn with `style:`. Color carries meaning through the style's name rather than being written per thing. A style takes `fill`, `border`, `line`, `text`, `badge`, `icon`, `shape`, `from-mark`, `to-mark`, `padding`, `corners` and a region's `opacity`, a title's position inside `text: (…)` (`style zone  text: (outside top, align: left)`), and how a box arranges what it holds and how big it is: `layout:`, `gather-children:`, `width:`, `height:` and their limits. It never places a thing against something else or adds one, so it can't carry a placement, a `gap:`, a `depth:`, or a line's `from:` or `to:`, nor `heading:` or `join-with:`, which name one node's own child; and it can't carry a `url:`, a `description:` or a deck's `cards:`.

- **A style may span kinds.** It gives each thing only the keys that thing has, so the style above gives nodes their border and lines their color.
- **A style must give a thing at least one key it has.** A style that dresses a thing in nothing is on the wrong thing.
- **What the statement says beats any style**, wherever `style:` sits on the line. Between styles, the later wins: `style: equipment, critical and alarm` applies in that order.
- **A key written twice on one statement is refused**, quoting both values: two words on one line are equally explicit. So is a setting twice in one bracket, `style:` twice, one style twice in a list, and a style name declared twice.

### Themes

`diagram  theme: nord` names a theme, which supplies every color the file doesn't state.

| theme | |
|---|---|
| `dark` | the default |
| `light` | the same roles on a white page |
| `solarized-dark`, `solarized-light` | [Solarized](https://ethanschoonover.com/solarized/) |
| `gruvbox-dark`, `gruvbox-light` | [Gruvbox](https://github.com/morhetz/gruvbox) |
| `catppuccin-mocha`, `catppuccin-latte` | [Catppuccin](https://catppuccin.com) |
| `nord` | [Nord](https://www.nordtheme.com) |
| `dracula` | [Dracula](https://draculatheme.com) |
| `vesper` | [Vesper](https://github.com/raunofreiberg/vesper) |
| `high-contrast-dark`, `high-contrast-light` | no fills to lean on, every line at full strength |
| `print` | a white page, black lines and no fills, for paper |

Each borrowed palette is its scheme read as a diagram (a page, a box, a border, text, a line), not a copy; their licenses are in `NOTICE`. An unknown name is refused with the list. `--theme light` on the command line overrides the file's theme, so one source renders a light and a dark image.

A theme draws a container quieter than a leaf, keyed on having children. A box whose only children are its badge, its heading or things joined to its text draws as a leaf.

### Theme colors

A color you write stays that color under every theme. To follow the theme, name a theme color. Every theme defines the same set, all beginning `theme-`:

| color | is |
|---|---|
| `theme-page` | the page |
| `theme-text` | text |
| `theme-muted` | quieter, secondary text |
| `theme-fill` | a box's fill |
| `theme-border` | a box's outline |
| `theme-line` | a line |
| `theme-primary` | the theme's signature color |
| `theme-primary-subtle` | the same, mixed toward the page |
| `theme-on-primary` | text that reads on a solid `theme-primary` |
| `theme-secondary`, `theme-secondary-subtle`, `theme-on-secondary` | the same for its second color |

```
style synced  fill: theme-primary-subtle  border: theme-primary
style live    fill: theme-primary
style dim     text: (color: theme-muted)
```

A box with a theme fill and no text color of its own gets text that reads on that fill, so `style live` needs no `text:`. A hand-picked fill gets no such help. A `theme-` name no theme defines is refused with the list.

### Defaults

```
default node       border: #4a8a5c
default leaf       fill: #2e5d3a
default container  fill: #1a2620  border: #2a3a30
default edge       line: #7a8a99  text: (color: #9aa5b1, size: small)
```

A default is a style every thing of one kind wears without naming it: `node`, `leaf` (no children but those of its label), `container` (some), `edge`, and the four `default guide` kinds. The more specific word wins, all the way down: the theme, `diagram`, `default node`, `default leaf` or `default container` or `default edge`, the thing's styles in order, and what its own line says.

A container inside another container is filled a shade further from the page than the one it sits in, so the two read as two backdrops. An invisible container (`shape: none`) doesn't count, and a stated `fill:` wins as always.

A default takes the words a style does and may wear a style of its own (`default edge  style: quiet`), laid beneath its own words. It is strict about kind, since it names its kind: `default edge  fill: red` is refused, pointing to `line:`. `icon:` is a leaf's alone. A default carries no `url:` or `description:`. Each kind is written once, and `default leaf node` is refused, naming `default leaf`.

### The diagram

```
diagram  theme: nord  background: #1e2229  text: (color: #e0e0e0)
diagram  title: "How a login reaches the database"
```

`diagram` holds what covers the whole drawing: `theme`, `background` (the page behind everything), `text: (color: …)` for every text, `guides: show`, `checks: (…)` ([Findings](#errors-and-findings)), and `title`. It has no name, since a file holds one diagram, and a second one is an error. `diagram text:` takes a color only; a text size belongs on a default.

`title:` names the drawing, in quotes. It isn't drawn: the SVG carries it as its own title, which a browser shows on the tab and a screen reader announces, and a page made with `--page` is headed with it.

### Destinations

```
node docs "Documentation"  url: "https://example.com/docs"
node store "Store"  right of docs (gap: 12)
edge docs -> store  "read first"  url: "https://example.com/order"
```

`url:` makes a thing clickable in a viewer that follows links. The whole thing is the target: a node's box and everything in it, a line and its text. The value is quoted, since an unquoted `//` starts a comment. Nothing about a destination is visible. A container's destination reaches children that name none. A line with no text may have one; an unseen wider copy of the line takes the click. A style may not carry one.

A thing can have several links, written one after another, each with a name and a badge in a bracket after it:

```
node api "Orders API"
  url: "https://docs.example.com/orders" (name: "Docs", icon: "D" (fill: #3a6ea5, text: white))
       "https://github.com/…" (name: "GitHub", icon: gh)
       "https://wiki.example.com/orders" (name: "Wiki")
```

- **`name:`** is what a reader is shown, in quotes. A link with none shows its site, such as `github.com`.
- **`icon:`** is its badge. Quoted, it is letters in a small circle, `icon: "GH"`, whose colors go in a bracket after it, `(fill: #24292f, text: white)`; left out, they are the theme's. Unquoted, it is a picture: a built-in icon, or one declared with `icon <name>` ([Your own icons](#your-own-icons)), which keeps its own colors. With no `icon:`, the badge is the first letter of the name.
- **In an SVG**, a click follows the first link, and the browser's tooltip lists them all. **On a page** made with `--page`, a click selects the thing and the panel beside the drawing lists its links; a link is followed from there ([A page for looking at a diagram](#a-page-for-looking-at-a-diagram)).

The same address twice in one `url:` is refused, and so is a `javascript:`, `vbscript:` or `data:` address, since clicking it would run what it carries. Any other address is accepted, an app's own included, such as `vscode://file/…`.

A link can be declared once, with its name and badge, and used by name. A quoted value after `url:` is an address and an unquoted one is a declared link, and the two mix in one list in the order written:

```
url orders-docs  "https://docs.example.com/orders/v2/reference" (name: "Docs", icon: "D" (fill: #3a6ea5, text: white))
url orders-code  "https://github.com/example/orders/tree/main/services/api" (name: "Code")

node api "Orders API"  url: orders-docs  orders-code
node worker "Worker"   url: orders-docs  "https://example.com/runbooks/worker" (name: "Runbook")
```

A declaration may list several links, each a quoted address or another declared name, and a use gives all of them in order:

```
url orders-links  orders-docs  orders-code  "https://wiki.example.com/orders" (name: "Wiki")

node api "Orders API"  url: orders-links
```

A declared link's name and badge are its own, so a bracket after its name in a `url:` is refused; to show it differently, declare another. A declaration may come before or after its use. Refused, each with a message: a name used but never declared, a name declared twice, a declaration that reaches itself through its own list, and a name that starts a placement, such as `below`, since a placement may follow a `url:` on the same statement.

### Descriptions

A box or a line can carry a description: text a reader asks for, shown in the panel when it is selected on a page made with `--page`, and never drawn. It can be written three ways.

On the thing's own statement, quoted:

```
node proxy "Proxy"  description: "Forwards each request by its path."
```

At a distance, for things already named, so a long text doesn't crowd the diagram's statements:

```
node proxy "Proxy"
node orders "Orders"  right of proxy
edge to-orders proxy -> orders

description for orders and to-orders """
Owns the order records.

- `/orders` lands here
- see [the docs](https://example.com/orders)
"""
```

Or named, for any box or line to take by that name:

```
description replica """
One of three identical replicas behind the proxy.
"""

node r1 "Replica 1"  description: replica
node r2 "Replica 2"  description: replica  below r1
```

`description:` takes the text quoted, or a description's name unquoted, as `icon:` takes letters quoted and a picture's name bare. `description for` names boxes and named lines, separated by commas or `and`; a name that is neither is refused. A long text goes between `"""` marks, where line breaks are kept and the indentation every line shares is taken off.

The text is Markdown, in part: paragraphs, lists (`-`, `*` or `1.`), `**bold**`, `*italic*` or `_italic_`, `` `code` `` and links, `[text](https://…)`. Anything else shows as written. A link may go to any address but a `javascript:`, `vbscript:` or `data:` one, which is refused, as it is in a `url:`.

**In an SVG**, the description is the thing's hover text, with the marks taken out and each link's address after its text. Writing one never moves anything in the drawing.

A thing has one description: two on one statement, or one there and another from `description for`, are refused. So is a name declared twice. A style and a default carry none.

## Errors and findings

An **error** means the file can't be drawn: an unknown key, two placements on one axis, a cycle. Nothing is drawn, and the message names what to write instead. A **finding** is about a picture that was drawn and may not read as meant. A render with findings succeeds.

| kind | reports | default |
|---|---|---|
| `text-overlap` | a text on another text, on a line it doesn't belong to, or on a node it doesn't belong to; a text running out past the border of the container it sits in; a node over its container's title; a deck's card over the text of the card behind it | on |
| `text-overflow` | a text running out of a box whose stated size is too small for it | on |
| `edge-node-overlap` | a line across a node that isn't one of its ends, or through its own ends; or lying along a node's drawn border, where the border hides it | on |
| `edge-overlap` | two lines on one run for a stretch, however short; a collapsed bundle's bus, and lines from one statement such as `edge a -> b, c`, shared on purpose, are not reported | on |
| `crowded-edge-ends` | several line ends bunched on a side too short to space them: two ends' marks would touch, or, where neither has a mark, the lines come within a third of a unit | on |
| `node-overlap` | two nodes on one spot that no layout, `inside`, `on` or `overlap: allow` accounts for; `inside hub top-right` accounts for covering `hub`, not `hub`'s other children, and a box that draws nothing (no fill, border or text) can't be covered | on |
| `node-overflow` | a node placed against its container's side or corner that the container has no room for there: less room on the far side than it keeps from the side it names | on |
| `edge-no-length` | a line between two boxes that touch, drawn as its marks at the seam | on |
| `edge-crossings` | two lines crossing | off |

A finding is one line, in the form editors already read:

```
diagram.reladraw:12: warning(text-overlap): text "statements" covers the top-left corner of node resolver; the overlap is 3 units wide and 2 units tall
```

The file and line of the statement at fault, `warning` in a fixed spot, the kind, then what happened, saying where and how much in the file's unit, so the fix is plain without the picture. A finding never chooses a fix, though it may list the ways to write one.

Kinds are turned on or off by name, in the file or on the command line: `diagram  checks: (edge-crossings: on, crowded-edge-ends: off)`, or `--checks "edge-crossings: on"`. A kind not mentioned keeps its default. A deliberate overlap is stated on the thing itself (`overlap: allow`), not turned off for the whole file.

On a page written by `render --page`, the findings are listed in the side panel. On a page that edits, the playground and `serve`'s page, nothing is checked until **Check** (or `c`) is pressed, unless **Check as I type** is on in the Settings menu; an edit after a check dims the findings rather than clearing them. While the source is shown, they appear in a band under the picture, the first three of them, with **View all** to open the side panel; × closes the band until the next check. An error that stops the diagram drawing heads the list in the side panel. Clicking a finding lights every box, line and text it names, and, with the source shown, selects its line.

## The command line

```
reladraw render diagram.reladraw -o diagram.svg
reladraw check diagram.reladraw
```

`render` draws the SVG and prints any findings. `check` does the same layout and prints only the findings, writing nothing, so an agent iterating leaves a good SVG alone. The bare `reladraw diagram.reladraw` is refused, pointing to `reladraw render`, and a mistyped command is reported with the near match.

| option | |
|---|---|
| `-o`, `--out` | where `render` writes; defaults to the input with `.svg`; `-` for standard output |
| `--page` | `render` writes a page for looking at the diagram instead, defaulting to the input with `.html` |
| `--theme <name>` | render in another theme, whatever the file says |
| `--guides` | draw the guides |
| `--checks "<kind>: on, …"` | turn kinds of finding on or off, over the file |
| `--no-checks` | print no findings; errors still print |
| `-v`, `--version` | print the version |

`reladraw serve diagram.reladraw` opens a page for the diagram that redraws whenever the file changes and can edit and save it, `reladraw serve` with no file opens the playground on this machine, and `reladraw note` describes a change made to a served file; see [A page that follows its file](#a-page-that-follows-its-file).

`render --page`, `check` and `serve` also take a page spec, a folder, or several diagrams, and make one page of them all; see [A page of several diagrams](#a-page-of-several-diagrams).

`reladraw install-skill` installs the agent skill that came with this version of reladraw, for every project, by running `npx skills add` on it with `--copy`. `--claude` installs it in `~/.claude/skills`, `--agents` in `~/.agents/skills` (Codex and others), and both may be given; with neither, it asks, or, with no terminal to ask in, refuses and names them. For any other agent it prints the `skills` command to run.

The output is a standalone SVG: every picture is drawn into it as path data, never from a font or a linked file. A web page can draw a diagram in place with `<reladraw-diagram>`; see "In a web page" in the README.

### A page for looking at a diagram

```
reladraw render arch.reladraw --page
```

`--page` writes `arch.html`: one self-contained file, for opening in a browser, attaching or committing, that needs nothing running and fetches nothing. The page is in the diagram's own colors, so a dark diagram doesn't sit on a white page, and it is headed with `diagram title:`, or the file's name when there is none. Under the title it says which file it was drawn from and when, such as "drawn from arch.reladraw, 2026-11-05 14:32": the page is a snapshot of the file, and is behind it once the file is edited, until it is rendered again. Drag to pan, or press `g` to grab the diagram and pan it with the arrow keys or `h` `j` `k` `l` (Shift for bigger steps, `g` or Escape to let go); scroll, pinch or double-click to zoom; Fit shows the whole diagram and 100% returns it to its own scale. The zoom is always shown, with "Fit" beside it while the whole diagram is in view. There is a full-screen button. The Export menu saves the page itself, as it was written rather than at its current zoom; the `.reladraw` source it was drawn from; or the picture as an SVG or a PNG, as `render` would draw it; or copies the SVG. Each is named after the source file: `arch.html`, `arch.reladraw`, `arch.svg`, `arch.png`. In Chrome and Edge it asks where to save; other browsers put the file with their downloads. The findings are listed beside it, and clicking one lights up what it names. A box's or a line's name shows under the pointer.

**The Settings menu** holds the page's settings, each row a switch that says on or off. **Theme** opens a list of themes, and draws the diagram in the one picked, as `--theme` would, keeping the view and the selection; a page or text color the file states holds in every theme. It starts on "Diagram's theme", the one the file names (or dark), which follows the file when it is rendered again. A theme picked by name is the reader's: it holds on every reladraw page in that browser, whatever the file says, until "Diagram's theme" is picked again. **Side panel** shows or hides the panel beside the drawing, which then stays hidden whatever is selected. **Auto-hide panel** shows it only while something is selected or the findings are open, and the findings start folded. Both are remembered by the browser for every page. **Findings**, with their count, open or fold the findings in the panel. **Guides**, with their count, draws the [guides](#guides) as `--guides` does; it starts as the file or `--guides` says, and a change lasts for that page only. Save SVG, PNG and Copy SVG take the theme and the guides as shown.

**From the keyboard**, `m` reaches the bar: it is ringed, each control shows its letter, and a strip under it names where the keys are and which keys work there. `s` opens Settings, `x` opens Export, `h` opens Help, and `f` goes full screen. In a menu a row's letter does what the row does, and the menu stays open, so several can be changed in turn: in Settings, `t` theme, `p` side panel, `a` auto-hide, `f` findings and `g` guides; in Export, `p` this page, `r` the source, `s` SVG, `n` PNG and `c` Copy SVG; in Help, `k` the keyboard shortcuts, every key the page answers to on one sheet, and `r` the syntax reference. The arrow keys and Enter work too. In the theme list the arrows draw the diagram in each theme as they reach it, and Enter keeps the one reached. Backspace steps back one level at a time: from the theme list to Settings, from a menu to the bar, from the bar to the diagram, and then lets go of a grab, a lit finding and the selection in turn. Escape goes straight back to the plain diagram from anywhere: every menu closes, a theme tried and not kept is dropped, and a grab, a lit finding and the selection are all cleared. With the menus closed, `p` shows or hides the side panel and `f` goes full screen; `+` `-` `0` `1` zoom at every level.

**A click on a box or a line selects it**, and never follows a link. The selection is amber; what feeds it is green, what it feeds is red, and what is both, in a loop with it, is purple; the lines are dashed and moving the way they run, and the rest dims. A line runs from the end without an arrowhead when only one end has one, whether the arrow, `from-mark:`, `to-mark:` or a style put it there, and otherwise from the end written first; a dot, a diamond or a crow's foot isn't an arrowhead. The panel beside the drawing names the selection and lists its links, each with its badge, and the boxes it comes from and goes to; a link opens in a new tab, and a box selects it. One line out each way lights by default; the panel's buttons light everything upstream, everything downstream, or everything both ways. Its description, if it has one, comes last ([Descriptions](#descriptions)). A box with links underlines its text under the pointer. A click on the background, Escape or Backspace clears the selection.

**A link to one box or line** names it as the source does, after a `#`: `arch.html#server.docker` opens the page zoomed to that box with it selected, and `arch.html#one` does the same for the line named `one` (`edge one dumps.db1 -> cluster.hub`). A diagram small enough to show at its own size opens as usual, with the box or line selected. A name the diagram doesn't have selects nothing and shows the whole diagram, with a note at the top saying so and naming the nearest name it does have. The same link works on a page that `reladraw serve` shows. On a page of several diagrams, the link names the diagram first ([below](#a-page-of-several-diagrams)).

**Selecting from the keyboard**: `s` puts a letter on every box and line, and typing a letter selects that thing. Things in view get the one-letter labels; past 26, the rest take two letters. `/` starts a filter that narrows what gets a letter, live as it is typed: a plain word matches a box's or a line's text, `is:node`, `is:edge` and `is:container` match a kind, and `style:synced` matches what wears that style. Words combine, so `/is:edge rclone` letters only the lines whose text says rclone. Enter ends the filter and the letters pick again, or selects the match at once when there is only one. With something selected, `n` letters what is one line away (from a box, its lines and the boxes at their other ends; from a line, its two ends), `i` letters the boxes inside the selected box and the box it sits in, and `l` letters its links, which a letter opens in a new tab: on the side panel's rows when the panel is shown, and in a small list beside the selection when it is hidden. Backspace steps back a letter, then out of the filter, then out; Escape clears everything. A picked thing out of view is brought into it.

Keys: `+` and `-` zoom, `0` fits, `1` is actual size, `f` is full screen, `p` shows or hides the side panel, `s` and `/` select, `n` `i` `l` step from the selection, Escape clears the selection.

### A page that follows its file

```
reladraw serve arch.reladraw
```

`serve` opens the same page in the browser, served from this machine and tied to the file: whenever the file changes on disk, whoever changed it, the page draws it again, keeping the view, the theme and the selection. Under the title it says the page is live, and when the file was last read or changed. A file that stops drawing keeps the last picture that drew, with the error at the head of the findings, and draws again as soon as the file does.

The **Edit | View** switch beside the title (or `e`) shows the source beside the picture, colored as in the playground, and the picture redraws as you type. The **Help** menu in the bar holds, beside the keyboard shortcuts and the syntax reference, the **Language cheatsheet** (or `?`), the language on one screen: a card per topic, each example colored as in the editor beside what it does, with a filter that keeps the rows holding every word typed. While the source is shown, the side panel stays out of the way unless something is selected, the source has an error, or the findings are opened from Settings. The divider between them can be dragged. **Save** (or ⌘S, Ctrl+S) writes the file, and nothing else does; a dot beside the file's name means there is text the file doesn't have. **Format** lays the source out as `reladraw format` would, with the nearest `.reladraw-format`.

If the file changes on disk while the editor holds unsaved text, the text stays, and a strip says the file changed, by whom when that is known, with **Load it** to replace the text with the file's and **Keep mine** to carry on. Saving over a change made since you started editing asks first.

**Versions** (or `o` from the bar) lists the file's versions since the server started, newest first: each one saved from the page, each change on disk, and each change an agent described with `reladraw note`, with its note. Picking one puts it in the editor as unsaved text, to save if you want it back. They are kept only while the server runs.

One server serves the folder it was started in, and only `.reladraw` files inside it, to this machine only. Serving another file from that folder opens its page on the server already running and returns at once. Ctrl-C stops the server, and an open page then says so; it follows the file again when a server is started in the same folder. `--no-open` prints the page's address instead of opening it.

**Export ▾ ▸ This page** saves the diagram as `reladraw render --page` would write it: a page to send, not one tied to the file.

```
reladraw serve
```

With no file, `serve` opens the playground, served from this machine: the source shown, with a **File** menu holding Examples…, Open… and Save…, and the format settings, with your text kept in the browser. Its first Save asks for a path inside the folder, such as `docs/flow.reladraw`, and asks before replacing a file already there. From then on the page is tied to that file, as if `serve` had been given it.

```
reladraw note arch.reladraw "moved the cache under the API"
```

`note` describes the change just made to a served file, for its Versions list, which shows it as an agent's. It reaches every server on the machine whose folder holds the file, wherever it is run from, so a file open on two pages is noted on both. With no server showing the file, it notes nothing, says so, and succeeds.

### A page of several diagrams

```
reladraw render --page library.reladraw-page
reladraw serve library.reladraw-page
```

A page spec lists diagrams for one page, which opens on an overview of them all and opens each from there. It is a file of its own, ending `.reladraw-page`, written like a diagram: a keyword first, then `key: value` settings, with `//` comments.

```
// the library's diagrams, in the order they're picked
page  title: "Neighborhood library"  kind: list  theme: nord

diagram borrow.reladraw  "Borrow"
diagram return.reladraw  "Return"

group "Holds"
diagram hold.reladraw   "Place a hold"
diagram renew.reladraw  "Renew"
```

- **`page`** comes once, with the page's settings: `kind:`, which is required, and `title:` and `theme:`, which are optional. The kinds are `list` and `grid` (below); `versions`, `steps` and `drill-down` are refused as not built yet. The title heads the page, and defaults to the spec's file name. The theme colors the overview, and defaults to `dark`. A diagram opened from the overview keeps its own colors.
- **`diagram`** lists one diagram: its path from the spec's folder, quoted when it has a space, and then, optionally, a quoted label. The overview and the drop-down pick a diagram by its label, or by its title when it has none. The page lists the diagrams in the spec's order, and a path listed twice is refused.
- **`group "…"`** starts a group, whose diagrams are the ones listed after it, up to the next `group`. The overview puts each group in a box headed by its name, and diagrams listed before the first group go in a box headed "Ungrouped". A group may have no diagrams yet; two groups with the same name are refused, and groups don't nest.

```
// each feature from three sides
page  title: "Neighborhood library"  kind: grid  rows: "Feature"  columns: "Perspective"

row    borrow  "Borrow"
row    return  "Return"
column desk    "At the desk"
column code    "In the code"
column deps    "Depends on"

diagram borrow.desk  borrow/desk.reladraw
diagram borrow.code  borrow/code.reladraw
diagram borrow.deps  borrow/deps.reladraw
diagram return.desk  return/desk.reladraw
diagram return.code  return/code.reladraw
```

**A grid** puts its diagrams in rows and columns, such as several features each seen from the same few sides. `row` and `column` each name one row or column and give its quoted label, which heads it on the page; the name has no dot in it. In a grid, `diagram` names its cell first, row then column with a dot between (`borrow.desk`), and then the diagram's path. A cell has no label of its own: its row's and its column's name it. A cell may have no diagram, as `return.deps` above. `rows:` and `columns:` on `page` say what the rows and the columns are, and are optional. A cell naming a row or a column that isn't stated, a cell or a file given twice, two rows or two columns with the same name, a grid with no rows, no columns or no diagrams, and `group` in a grid are refused; so are `row`, `column`, `rows:` and `columns:` in a list.

A long `page` line may be broken over several lines, as a diagram's statements may. `reladraw format` lays a spec out too, lining up neighboring `diagram` lines in columns, and neighboring `row` and `column` lines; `.reladraw-format`'s settings are for diagrams and don't apply to it. An unknown keyword or key, a key written twice, or a missing `page`, `kind:` or diagram is an error naming the line.

```
reladraw render --page diagrams/
reladraw render --page borrow.reladraw return.reladraw -o lending.html
```

A plain list needs no spec. A folder makes a page of the `.reladraw` files directly inside it, sorted by name and titled with the folder's name, written beside the folder as `diagrams.html`. Several files make one page in the order given, and `render` needs `-o` to name it. `render --page` of a spec writes the page beside the spec under its name, `library.html`. Without `--page`, `render` refuses all three, since they make a page, not an SVG. A spec or a folder goes on its own, not among other inputs. `check` takes the same inputs and prints each diagram's findings under its own path.

**The page** opens on the overview: each diagram drawn small on a card under its label, in the page's theme. A click on a card opens that diagram, on the same page as `--page` writes for one diagram. The title then reads with a ← before it, and a click on it goes back to the overview. A drop-down beside the title switches between the diagrams. For eight diagrams or fewer it shows each one's drawing, and for more it lists the labels in columns, groups flowing down them under their names. From the keyboard, `o` goes back to the overview and `]` and `[` open the next and the previous diagram. `m` then `d` opens the drop-down, whose rows are lettered in the spec's order, and a row's letter opens it. On the overview, `s` puts the same letters on the cards.

A link opens the page on one diagram by its path as the page lists it, after a `#`: as the spec writes it, the file's name for a folder, or the path as given for several files. `library.html#borrow.reladraw` opens that diagram, and a colon and a name after the path select a box or a line in it, as on a page of one: `library.html#borrow.reladraw:desk`. A path the page doesn't list opens the overview, with a note naming the nearest path it does list.

A grid's overview is a table: the columns' labels across the top, the rows' labels down the left, what each is in the corner, and each cell a drawing with no label, a cell with no diagram drawn as a dashed outline. With a diagram open, the drop-down's button names its row and its column, "Borrow · In the code", and opens the same table, the open diagram's row and column tinted. Up to 25 cells it shows each one's drawing; past that, plain cells under the labels. In it the arrow keys move to the nearest cell with a diagram in that direction, and Enter opens it, so "the same side of another feature" is `m` `d`, an arrow and Enter. `]` and `[` and the letters go in reading order, along each row and then on to the next, passing over empty cells.

**Served**, the page follows the spec and every diagram on it: a diagram redraws on its card and when open as soon as its file changes, and a change to the spec relabels, reorders, regroups or drops the cards. A diagram that stops drawing says why on its card and opens to show the error. A diagram the spec names that isn't there is listed over the cards with its line, and the rest still draw. A folder served is followed too, so a diagram added to it gets a card and one taken out goes.

Edit follows the view. On the overview it shows the spec, and the cards redraw from it as you type, before it is saved. With a diagram open, it shows that diagram's source. Each file keeps its own unsaved text, Versions and Save, and a ● on a card and on its drop-down row marks a file with text not saved. Served from a folder or from several files, Edit on the overview shows the spec they imply; its first Save asks where to write it as a `.reladraw-page`, with each diagram's path written from the spec's folder, and the page then follows that spec.

### Formatting

```
reladraw format diagram.reladraw other.reladraw
reladraw format --check diagram.reladraw
reladraw format - < diagram.reladraw
reladraw format --init
```

`format` lays each file out again in place. By default every statement is on one line, and neighboring statements with the same keyword line their clauses up in columns, each as wide as its longest clause plus two spaces; a blank line or a new keyword starts a new set of columns, and a comment line between them doesn't. A comment at the end of a line lines up with the others in its set. A statement written over several lines with a comment among them keeps its lines, with the indent tidied. Blank lines stay as written, and so do Windows line endings.

Inside a clause, spacing comes out as these pages write it, whatever was typed: one space after a key's colon and between words, none just inside a bracket, and a comma against the word before it, so `line:( corners:rounded , path:square )` becomes `line: (corners: rounded, path: square)`.

Only whitespace changes, and the order of clauses when `clause-order` asks: every word is copied as it was written, and the result is checked to draw exactly what the original did. A file that doesn't parse is reported and left alone, and the other files still run. `--check` changes nothing, prints each file that would change, and fails if there is one, for a pre-commit hook or CI. A shell expands `*.reladraw` into the files; folders aren't searched. A `.reladraw-page` given to `format` is laid out as a page spec ([A page of several diagrams](#a-page-of-several-diagrams)).

`-` in place of the files reads the diagram from standard input and prints it formatted, touching no file. That is how an editor formats a buffer, saved or not: Vim's `:%!reladraw format -`, or the command a format-on-save package runs. Its settings come from the nearest `.reladraw-format` to the current folder.

The settings are in the nearest `.reladraw-format`, in the file's folder or a folder above it; with none, the defaults. A project that puts one at its top keeps everyone's formatting the same. `reladraw format --init` writes one in the current folder with every setting at its default and a comment on what each value does, and refuses if one is there already. One setting a line, as in a diagram:

```
// keep each clause straight after the last
columns: off
clause-gap: 2
```

| setting | values, default first |
|---|---|
| `wrap-at` | `off`, or a number of characters: past it, a statement wraps onto as few lines as fit |
| `clause-per-line-at` | `off`, a number of characters, or `always`: past it, every clause gets its own line |
| `setting-per-line-at` | `off`, a number of characters (`60`), a number of settings (`3 settings`), or both (`60 or 3 settings`): a bracket of two or more settings on a line past the length, or holding that many, opens one setting to a line |
| `first-line` | `text` (keyword, name and texts), `name`: where a broken statement's first line ends |
| `clause-order` | `as-written`, or a list of kinds: `placement`, and keys by name, such as `style, placement, fill` |
| `columns` | `aligned`, `off` |
| `columns-shared-by` | `same-keyword-neighbors`, `neighbors`, `same-keyword` (across blank lines), `file` |
| `clause-gap` | a number of spaces, `2`; or `tab`, with `columns: off` only |
| `trailing-comments` | `shared-column`, `after-statement` |
| `comments-inside` | `keep-lines`, `move-above` (joined, comments above it), `refuse` (left alone, comment named) |
| `continued-lines-indent` | where a broken or kept statement's later lines start: `4` or another number, `tab`, `under-name`, `under-name + 2`, `under-text` (under the name when there's no text) |
| `blank-lines` | `as-written`, `exactly 2`, `at-most 3` |
| `edge-name-and-ends` | `one-column`, `own-columns` (name, each end and the arrow a column each) |

An unknown setting, one written twice, or a value it doesn't take is an error naming it.

**Breaking a long statement.** With both at a number, a statement up to `wrap-at` stays on one line, one up to `clause-per-line-at` wraps, and a longer one goes one clause to a line. Its length is measured as it would be printed, lined up with its neighbors, so a short statement pushed past the width by a long neighbor's columns breaks too; its first line still lines up with theirs. A statement that can't break, such as a node's name and text with nothing after them, is left as it is, even when its columns carry it past the width. A break falls only between clauses, never inside one, so a clause longer than the width stands alone on its line, past it, unless `setting-per-line-at` opens its bracket. A statement broken by hand is broken again by these rules, or joined when they leave it short enough; one kept on its lines for a comment among them is left as it is. A comment at the end of a broken statement follows its last line.

```
// wrap-at: 60
node  confirm  "Confirm"
    below accept (gap: tight)  left of accept (gap: wide)
    style: plain
```

**Opening a bracket.** `setting-per-line-at` puts each setting of a long or full bracket on its own line, further in, and its `)` on the line after them. It measures each line as laid out, so after `clause-per-line-at` it looks at each clause's line alone. A bracket on one line is written with a comma between its settings.

```
// clause-per-line-at: always
// setting-per-line-at: 60 or 3 settings
style  table
    shape: table (
        headings: "Field | Type"
        column-styles: -, dim
        column-gap: 3
    )
```

**Ordering clauses.** `clause-order` lists the kinds of clause in the order they are written: `placement` for every relation, and a key by its name (`style`, `fill`, `via`). Kinds it leaves out follow, in the order written, and clauses of one kind keep theirs. A node's or edge's texts never move, since the language takes them only straight after the name; `text` in the list means a style's `text:` key. A clause never moves where moving it would change what the statement says.

## Attributes

Every attribute, and what takes one. A node's kind is what its body is: a box (`shape:`), a picture (`icon:`) or bare text (`shape: none`).

| attribute | box | picture | bare | line | says |
|---|---|---|---|---|---|
| `style` | ✓ | ✓ | ✓ | ✓ | the styles to wear, one or a list |
| `shape` | ✓ | | ✓ | | the outline |
| `icon` | | ✓ | | | the picture the node is drawn as |
| `badge` | ✓ | | | | a picture joined to the text |
| `cards` | ✓ | | | | a deck's cards, when they are only texts, front first |
| `fill`, `border` | ✓ | | | | colors |
| `corners` | ✓ | | | | `sharp` or `rounded`; only on a box's outline. A line's go in `line: (…)` |
| `text` | ✓ | ✓ | ✓ | ✓ | in a style only; on a statement, the bracket after the text |
| `layout` | ✓ | | ✓ | | how the children are arranged |
| `gather-children` | ✓ | | ✓ | | where the children sit in spare room |
| `heading` | ✓ | | ✓ | | the child that is the title |
| `join-with` | ✓ | ✓ | ✓ | | the thing this moves with |
| `description` | ✓ | ✓ | ✓ | ✓ | text for the page's panel ([Descriptions](#descriptions)) |
| `padding` | ✓ | | ✓ | | room inside the edge |
| `padding-top`, `-right`, `-bottom`, `-left` | ✓ | | ✓ | | one side's room, over `padding` |
| `width`, `height`, `min-…`, `max-…` | ✓ | | ✓ | | a stated size |
| `overlap` | ✓ | ✓ | ✓ | | `allow`: an overlap is meant |
| `depth` | ✓ | ✓ | ✓ | ✓ | drawn behind or in front of something |
| `url` | ✓ | ✓ | ✓ | ✓ | a destination |
| `from`, `to` | | | | ✓ | where the line leaves and arrives |
| `via` | | | | ✓ | the places it passes |
| `from-mark`, `to-mark` | | | | ✓ | the marks at its ends |
| `line` | | | | ✓ | its color, or everything about it in a bracket |

A point takes `style`, `fill` and `depth`; a region those, `opacity`, `border` and `padding`; a bundle `via`, `layout`, `order`, `line`, `from-mark` and `to-mark`.

**A word the table doesn't give the kind is an error.** A word that is an attribute nowhere is a misspelling, and the error lists what the kind takes. A word that is an attribute somewhere else is usually written on the wrong thing, so the error says where it belongs: `background:` on a node points at `fill:`, and `theme:` on one points at `diagram theme:`.

## What the language refuses

Deliberate omissions. What they protect is that the tool never *chooses* an arrangement: it computes the one you described.

- **Coordinates**, in any form. Every position is said relative to things the diagram contains, so it survives those things moving.
- **Guessing.** An axis nobody stated, an order nobody gave, a direction to separate two boxes, a way round a box. Each is refused or drawn as written and reported, never decided.
- **Avoiding.** A line goes where it is told and is reported where it crosses something. A box stays where it is placed and is reported where it overlaps.
- **Synonyms.** One spelling for each thing, and the others refused by name.
- **Silence.** An unknown key, an unknown icon, a word on the wrong kind of thing, a removed spelling: each is an error naming what to write instead.

Not on this list: saying more about where something goes. A statement that lets you be more precise is not a step toward auto-layout.

## Not built yet

Designed and absent from the code.

- **A line joining or leaving a bundle partway.**
- **Several marks at one end of a line**, such as a database's crow's feet.
- **Attributes, templates and functions**: definitions of your own that add placements, nodes and lines.

## Undecided

- `widths: match` on a hand-placed container, so "as wide as the widest of them" doesn't go stale.
- A text in a heading starts small, as bare text does, so a hand-built heading needs `(size: normal)` on its text. Whether it should start at a box's size is open.
- How a file sets its own unit.
- Spreading one side's line ends over the whole side.
- More layouts: `star`, `circle`.
- Naming the row and column each child of a grid goes in.
- Which side "faces" for two boxes placed diagonally. Today it is the side the line between their centers crosses; always across first is the other reading.

## Changelog

Pre-1.0, so the minor number is where a breaking change goes. Every removal is refused by name with the replacement quoted, rather than dropped in silence: an older file stops with an error saying what to write instead.

**Unreleased**

- **`layout: grid`** puts a container's children in rows and columns, in written order: `(columns: 3)` fills across, `(rows: 3)` fills down, and with neither the grid is as near square as the number of children allows. It takes `gap:`, `widths: match` and `align-children:`. See [Rows and columns](#rows-and-columns-layout-grid).

**0.39.0**

- **A box may be placed against a line**: `node clock  icon: clock  on req at 1/4`, `above req end`, `above req text`, or against a line's named text, `below sent`. A named point may be on a line, `point mid  req at 1/2`. A box on a line hides the line under it. See [Points on a line](#points-on-a-line).
- **Icons on a line.** `icon mail` is a label on a line, written among its texts and placed as a text is: `edge api -> mailer  icon mail (at: 1/4, above edge)`. A text may be named, `(name: sent)`, and a label placed against it, `icon mail (left of sent)`. `"sends email" (badge: mail)` puts an icon right of a text. See [Icons on a line](#icons-on-a-line).
- One child of a laid-out container may be placed against a box outside it, as in `node svc.parse "parse"  right of api` in a `layout: column`. That places the whole container, and the layout arranges the other children around it. It used to be refused, and the message blamed the container for saying nothing about where it goes.

**0.38.0**

- `layout: deck (step: …)` sets how far each card sits up and to the left of the one in front, and `step-up:` and `step-left:` set one direction. A card's text covered by the card in front is reported as `text-overlap`. Decks that don't state a step are drawn as before.

**0.37.1**

- A straight line from a box back to itself with two different sides named, as in `edge job -> job  from: bottom  to: left`, is drawn across the box and reported as running through it, where it used to be refused. With a side left unnamed or the same side at both ends it is still refused, and the message now asks for the sides.
- In the editor of `reladraw serve` and the playground, two spaces stay two spaces where macOS would turn them into a period and a space.

**0.37.0**

- On the `--page` page, selecting a box lights what feeds it and what it feeds by the arrowheads as drawn: one given by `from-mark:`, `to-mark:` or a style now counts, where only the arrow written in the line used to. A dot, a diamond or a crow's foot no longer counts as an arrowhead, so `a o-- b` runs from `a` as written.
- On the `--page` page, the panel's one button for lighting everything upstream and downstream is now three: everything upstream, everything downstream, or both ways. A box or line that is both upstream and downstream of the selection, in a loop with it, is purple instead of green.
- The skill says that a line whose two ends face the same way, as in `from: top  to: top`, needs `line: (path: square)` or `line: (path: curved)`, since a straight one runs along the borders or through the boxes. (#32)

**0.36.2**

- A line lying along a box's border is reported as `edge-node-overlap`, since the border hides it: a straight line from the top of one box to the top of another level with it used to run along both tops with nothing said. It is still drawn as written; for a line along its own box the finding suggests `line: (path: square)` or `line: (path: curved)`. A box with no border drawn (`shape: none`, `border: none`, an icon) isn't counted. (#32)

**0.36.1**

- On the `--page` page and in the playground, a grabbed diagram (`g`) is marked by a thin blue frame and a quiet hint instead of a thick accent border and a solid label.
- On the `--page` page and in the playground, dragging the diagram to pan it no longer selects its text. (#31)

**0.36.0**

- **A link may not be `javascript:`, `vbscript:` or `data:`**, on a box, a line, a `url` declaration or in a description; each is refused, naming the scheme, since clicking one runs what it carries. Every other address is accepted, so a description can now link to an app, such as `vscode://` or `obsidian://`, where it used to take only `https:`, `http:`, `mailto:` and paths. (#30)
- `reladraw serve` answers an address it can't decode, such as `/50%off`, with 400 Bad Request and a message saying so, instead of 500. (#30)

**0.35.0**

- **A link to one box or line**: `arch.html#server.docker` opens the `--page` page, or a page `reladraw serve` shows, zoomed to that box with it selected, and a line's own name works the same way. On a page of several diagrams the diagram's path comes first, `library.html#borrow.reladraw:desk`, or alone to open that diagram. A name or path that isn't there is said in a note at the top, with the nearest one there is.
- **Clicking a finding lights everything it names**, not just what its statement drew: "node over covers node ware" lights both boxes, a line crossing a box lights the line and the box, and a crowded side lights the box and every line ending there. A text the finding names lights by itself, framed where it is drawn, rather than as the box or line it belongs to.

**0.34.0**

- **Bold, italic and underlined text.** A text's bracket takes `weight: bold`, `italic: on` and `underline: on`, a style carries them as `text: (…)`, and marked words take them from their style, so `[static]create()[/static]` can be underlined, as UML draws a static member. None of them moves anything. `bold:`, `font-weight:`, `font-style:` and `text-decoration:` are refused, naming the setting to write.
- **An open arrowhead, `vee`**: two strokes with no back and no fill, as UML draws an asynchronous message, a transition or a dependency, where `oarrow` would read as inheritance. Written as a word, `a --vee b` or `to-mark: vee`.
- A text with an escaped spaced slash, `"retry \/ backoff"`, is sized as the one line it is drawn as. It used to be sized as if the slash broke the line, so the text ran out past both sides of its box, and a line's text out past its background.

**0.33.1**

- An icon name that isn't Lucide's is answered with icons Lucide files under that word, too: `icon: mobile` suggests `smartphone` and `tablet`, and `icon: hard-disk` suggests `hard-drive`.

**0.33.0**

- **The icons are Lucide's.** `icon:`, `badge:` and a link's badge take any of [Lucide](https://lucide.dev)'s few thousand icons by its name, such as `server`, `smartphone` or `cloud`, all listed at [lucide.dev/icons](https://lucide.dev/icons). There used to be seven, drawn for reladraw. `laptop`, `package` and `database` keep their names with Lucide's pictures; `disk`, `desktop`, `cubes` and `cube` are refused, naming `hard-drive`, `monitor`, `boxes` and `box`. A name that isn't an icon is refused with the nearest ones. Icons are now drawn in lines with no shading, so a diagram with icons looks lighter, though nothing moves.

**0.32.1**

- `reladraw note` reaches every server whose folder holds the file, wherever it is run from. It used to reach only a server for exactly the folder it was run in, so a note run from a subfolder, or for a file served from a folder above, said nothing was noted.
- A file that isn't there is named as missing. `reladraw serve` and `reladraw note` used to say a missing `notes.txt` wasn't a `.reladraw` file, and `render` and `check` printed the system's raw `ENOENT` error; each now says there is no file or folder by that name.

**0.32.0**

- **A table.** `shape: table` draws a name over rows, for an ERD entity, a UML class or a key/value box: its children are the rows, `|` splits a row into cells that line up down the table, and a child holding rows of its own is a section under a rule. Its bracket takes `title: (fill: …)`, `headings: "…"`, `headings-style:`, `column-styles:`, `column-gap:` and `column-widths:`, a style may carry all of it, and a line can end at a row. Drawing one used to take a column layout, a gather and a left alignment on the box and two settings on every row. See [A table](#a-table).
- **Crow's-foot marks.** `erd-one`, `erd-zero-or-one`, `erd-one-or-many` and `erd-zero-or-many` draw a database diagram's cardinality at a line's end: `edge users [erd-one] -- [erd-zero-or-many] orders`.
- **`reladraw format` can open a long bracket**, one setting to a line, with `setting-per-line-at:` set to a length, a number of settings, or both. A bracket on one line is now written with a comma between its settings, which the language leaves optional. See [Formatting](#formatting).
- The reference now says a style may carry `layout:`, `gather-children:` and sizes, which it always could; it never places a thing against another.

**0.31.2**

- A diagram with nothing in it draws as an empty picture the size of its margins. It used to be written with a width and height of `-Infinity`, which browsers refused, and a page of a folder with no diagrams in it filled the console with errors.
- `reladraw serve` in a second folder, while another server already used the first port, said it was serving on that first port and opened the other server's page, which said the file wasn't there. It now names, and opens, the port it is actually on.

**0.31.1**

- On a page with a source, Check sits at the bottom left of the picture instead of the top left, out of the way of the drawing.

**0.31.0**

- **A page of several diagrams.** A page spec, a file ending `.reladraw-page`, lists diagrams with a label each, optionally under `group "…"` headings, and `reladraw render --page` of it writes one page that opens on an overview of them all, drawn small, with a drop-down to switch between them. A folder, or several files, make the same page without a spec. The page has its own `theme:`, and `o`, `[`, `]`, `m` `d` and `s` reach the diagrams from the keyboard. `reladraw serve` takes the same inputs and follows the spec and every diagram on it; Edit shows the spec on the overview and the open diagram's source otherwise, and the spec a folder implies can be saved as a file. `check` and `format` take a spec too. See [A page of several diagrams](#a-page-of-several-diagrams).
- **A grid of diagrams.** `kind: grid` in a page spec names its rows and columns with `row` and `column`, and puts each diagram in a cell, `diagram borrow.desk borrow/desk.reladraw`. The overview is a table under the rows' and columns' labels, a cell may be empty, and the drop-down is the same table, where the arrow keys move from cell to cell. Served, it follows the spec and its diagrams as a list does.
- **Help is in the page's bar**, beside Settings, on every page and in Edit and View alike, and `m` `h` reaches it. It holds the language cheatsheet where there is a source, a new sheet of every keyboard shortcut, and the syntax reference. It used to be in the source's bar, so it was gone whenever the source was hidden, and no page listed its keys.
- Selected bare text takes the selection's color instead of glowing round every letter, which made it hard to read.

**0.30.1**

- Selecting something whose statement runs over several lines marks every line of it in the source, not just the first.

**0.30.0**

- **Selecting a box or a line with the source open marks the line that states it**, scrolled into view, while the keyboard stays with the picture.
- **`serve`'s page has Format settings**, read from the nearest `.reladraw-format`. Its Save writes them back to that file, keeping its comments, or makes one beside the diagram when there is none in the served folder.
- **Hovering on the page shows only the name** of what is under the pointer; a description or a list of links is in the side panel. The SVG itself still carries them as hover text.
- **The side panel can be made wider or narrower** by dragging its left edge, or with the arrows once it has the focus; a double-click puts it back. The width is kept in the browser.
- **The strip that `s`, `m` and the other keys bring up floats over the foot of the picture**, so it no longer moves the drawing down.
- `reladraw serve` for a folder already served says plainly that it used the server already running and that nothing else needs starting.

**0.29.0**

- **The playground and `serve`'s page check only when Check is pressed**, as the playground did before 0.28.0, with **Check as I type** in Settings to check on every redraw. While the source is shown, the findings appear in a band under the picture, with View all to open the side panel. See [Errors and findings](#errors-and-findings).
- **Edit is now an Edit | View switch** beside the title, and the side panel stays out of the way while the source is shown.
- **The View menu is now Settings**, opened by `s` from the bar.
- **The picture's controls float over it**: Check at its top left, and the zoom at its bottom right. The page's bar keeps Export, Settings and Full screen. Fit leaves room above and below for them.
- **The cheatsheet opens as a large window**, from the source's Help menu or `?`: a card per topic, examples in the editor's colors, and a filter. Help also links the syntax reference.
- The hosted playground's bar is one line: its name, with GitHub's mark linking to the repository.
- **In the playground, Examples, Open… and Save… are in a File menu** in the source's bar. A page tied to a file keeps its Save button.
- The source's buttons wrap onto a second row when the source is narrow, instead of running under the picture.

**0.28.0**

- **`reladraw serve` opens a page that follows its file.** The page redraws whenever the file changes on disk, edits it beside the picture, and writes it on Save or ⌘S. Unsaved text is never replaced by a change on disk without asking, and a Versions menu keeps the file's recent versions, saved from the page, changed on disk, or described by an agent with **`reladraw note`**. One server serves a folder. See [A page that follows its file](#a-page-that-follows-its-file).
- **`reladraw serve` with no file opens the playground** on this machine; its first Save names a file in the folder, and the page then follows that file.
- **The playground is the page.** It gains selection, the side panel, View and the keys. The Guides box and the theme picker are now in View, and the theme picked there no longer writes a `diagram theme:` line into the source. Check is gone: the findings are in the side panel and redone as you type. Examples, Open…, Save…, Format settings, the cheatsheet and the text kept in your browser are as they were.
- **The page's Save menu is now Export**, opened by `x` from the bar, so that Save can mean writing the file on a served page. On a page with an editor, Export's This page saves a snapshot, as `render --page` writes it.

**0.27.0**

- **The `--page` page selects from the keyboard.** `s` puts a letter on every box and line and a letter selects it; `/` filters what gets a letter by text, `is:node`, `is:edge`, `is:container` or `style:`; with something selected, `n` letters what is one line away, `i` what is inside it and the box it sits in, and `l` its links. See [A page for looking at a diagram](#a-page-for-looking-at-a-diagram).
- **The `--page` page has a View menu**, and its bar keeps only the zoom, Full screen, Save and View. The theme, the side panel, auto-hide and the findings moved into View, each a switch that says on or off, and View gained **Guides**, which draws the diagram's guides as `--guides` does. **`m` reaches the menus from the keyboard**: each control shows its letter, a strip names where the keys are, Backspace steps back one level and Escape goes straight back to the plain diagram, clearing the selection too. In the theme list the arrow keys try each theme on the diagram, and Enter keeps one. See [A page for looking at a diagram](#a-page-for-looking-at-a-diagram).

**0.26.1**

- `h` `j` `k` `l` now pan only while the diagram is grabbed with `g`, as the arrow keys do, on the `--page` page and in the playground. In 0.26.0 they panned without a grab.

**0.26.0**

- **The arrow keys pan a diagram**, on the `--page` page and in the playground. Press `g` to grab the diagram: a border and a hint show it is held, the arrows pan it a step at a time, and Shift makes the steps bigger. `g` again or Escape lets go, and the arrows go back to whatever else uses them. Clicking into a text field lets go too. `h` `j` `k` `l` pan the same way without a grab.
- **The `--page` page has a theme picker**, which draws the diagram in any theme without moving anything, and Save SVG and PNG save the theme shown. It starts on the diagram's own theme, which follows the file; a theme the reader picks holds on every page in that browser until they pick the diagram's theme again.
- **The `--page` page's side panel can be hidden**, with the Panel button or `p`, or set to Auto-hide, showing only while something is selected or the findings are open. A long description now fills the panel's height instead of scrolling in the top part of it. Closing the findings clears the highlight a finding lit.
- The agent skill now leaves out `diagram theme:` unless the user asks for a theme.

**0.25.1**

- The agent skill now says that a distance and a direction after `and` start a second placement, and how to name a point to use as a target. No change to what the tool accepts or draws.

**0.25.0**

- **A link can be declared once and used by name**: `url orders-docs "https://…" (name: "Docs", icon: "D")`, then `url: orders-docs`, so long addresses stay out of the statements that link to them. A declaration may list several links, declared names among them, and a `url:` mixes names and quoted addresses. See [Destinations](#destinations).

- **Marked text takes its style's size**: with `style dim  text: (size: small)`, `"Some Node / [dim]something[/dim]"` draws the second line small, and a line that is all small is spaced as one. Markup used to take only a style's color, and a style with only a size was refused as saying nothing about text. See [Markup](#markup).

- **`2 right of and 3 below a`** is accepted, the same as `2 right and 3 below a`. It used to be refused with a message that took `and` for the name of a box.

- **A distance and a direction after `and` or a comma start a second placement**: `node b  right of a and 2 above c top` puts `b` right of `a`, with its bottom 2 above `c`'s top. It used to take `2 above c top` as a point added to the targets, so `b` was placed right of the region covering `a` and that point, with no warning, and the second half looked ignored. To get that reading, name the point first: `point p  2 above c top-center`, then `node b  right of a and p`.

- **A box or a line can have a description**, shown in the panel when it is selected on a `--page` page, and as hover text in an SVG. It is written on the thing, `description: "Forwards each request by its path."`; at a distance, `description for orders and to-orders """…"""`; or named, `description replica """…"""`, and taken with `description: replica`. The text is a small part of Markdown: paragraphs, lists, bold, italic, code and links.

- **A line's text can rise a stated amount off its line, or part of the way clear.** `above edge` and its kin always moved a text all the way clear, which on a slanted line can be well away from it. `(1 above edge)` now raises it one unit from its spot on the line, still crossing the line if that is short of clear, and `(1/2 clear above edge)` moves it half the way. `(1 above edge)` used to be refused, pointing to `edge-gap:`.

**0.24.0**

- **`reladraw install-skill` installs for Claude Code, the `~/.agents` folder, or both, and asks which.** It used to pass everything on to `skills`, which, given no agent, put a copy in the folder of every agent it knows, more than fifty of them, and in the current project unless `-g` was written. It now always installs for every project, in the places `--claude` and `--agents` name; `-a` and the other `skills` options are refused with the `skills` command that does the same, and `-g` is still accepted.

**0.23.1**

- **`reladraw format` no longer fails on a comment between a placement and its bracket**, such as `right of a`, then `// why wide`, then `(gap: wide)` on lines of their own. It stopped with "Cannot read properties of undefined"; it now keeps the comment where it was. Reported in #22.
- **A comma in a name is refused by name.** `node a,b` has been refused since 0.19.0, but the message said "a text is quoted — write "b" rather than b"; it now says a name may not contain a comma, because a comma separates the items of a list. Reported in #23.

**0.23.0**

- **A box or a line can have several links**, each with a name and a badge: `url: "https://github.com/…" (name: "GitHub", icon: "GH")  "https://docs.example.com/…" (name: "Docs")`. In an SVG a click follows the first and the tooltip lists them all. See [Destinations](#destinations).
- **A click on the page selects a box or a line.** The page made with `render --page` lights what feeds it in green and what it feeds in red, and a panel beside the drawing lists its links and the boxes at either end. A click no longer follows a link on the page; the panel does. See [A page for looking at a diagram](#a-page-for-looking-at-a-diagram).
- **A line with no text can have a link.** It used to be refused as too thin to click; an unseen wider copy of the line now takes the click.
- **A letter icon**: `icon gh  letters: "GH"  fill: #24292f  text: white` is a few letters in a circle, usable anywhere an icon is. See [Your own icons](#your-own-icons).
- **The page can save its own source, and itself.** A page made with `render --page` now carries the `.reladraw` file it was drawn from, so whoever is handed the page can get the source back. Its Export menu is now a Save menu: This page, .reladraw source, SVG, PNG and Copy SVG, and in Chrome and Edge each save asks where the file goes. Under its title the page says which file it was drawn from and when, so you can tell whether it is behind the file.
- **The agent skill keeps throwaway diagrams out of your project.** A diagram drawn only to show you something now goes in a folder outside the project, such as `~/.cache/reladraw/`, and a project's own diagram gets its page there too. While fixing findings it runs `reladraw check`, so no stray SVG is left beside the source.

**0.22.1**

- **`reladraw format` keeps to `wrap-at` once the columns are lined up.** A statement's length used to be measured on its own, before it was lined up with its neighbors, so a short one like `node  api  "API"  layout: column` stayed on one line and was then padded out by a long neighbor's name to nearly twice the width. It is now measured as printed and breaks like any other long statement; `clause-per-line-at` is measured the same way.
- **Output sent to another program is no longer cut off.** `reladraw format -` and `reladraw render -o -` stopped after the first 64 KB when their output went into a pipe rather than a file, and still reported success, so an editor formatting a large diagram could replace it with a shortened copy. All of it now comes through.
- **The agent skill puts a link on the thing it belongs to.** Asked to add links, an agent would add a new text node for each one; the skill now says to give the existing node or line a `url:`. When a diagram's things have real web addresses, such as a pull request's files, it offers to link them rather than doing it unasked.

**0.22.0**

- **`reladraw install-skill`** installs the agent skill that came with your reladraw, so it teaches what your copy accepts rather than what the main branch does. It hands the work to `skills`, passing on `-g`, `-a` and the rest. The npm package now carries the skill.
- **The agent skill opens each diagram it draws as a page in the default browser**, with `reladraw render --page` as the last step of every drawing rather than only when asked to show it. It doesn't open one when there is no display, or when the user has said not to.
- **The page says when it is showing the whole diagram**: its zoom reads "Fit · 62%" while fitted, and just the number once you zoom or pan. The Actual size button is now 100%, which is what it always did. Save SVG and Save PNG are under an Export button, which can also copy the SVG.
- **The playground pans and zooms as the page does**: − and +, Fit, 100%, the wheel, a pinch, a drag, a double-click, and the keys + - 0 1, with the zoom shown between − and +. Its one Actual size button, whose label named the view you would go to rather than the one you were in, is gone. The view stays where you left it as you type. Copy SVG, Save SVG and Save PNG are now under one Export button, so the row of controls fits.

**0.21.0**

- **A diagram can have a title**: `diagram  title: "How a login reaches the database"`. The SVG carries it as its own title, which a browser shows on the tab. See [The diagram](#the-diagram).
- **`reladraw render --page`** writes a page for looking at a diagram: one self-contained HTML file in the diagram's colors, headed with its title, that pans, zooms, goes full screen, saves the SVG or a PNG, lists the findings and lights up what each one is about. See [A page for looking at a diagram](#a-page-for-looking-at-a-diagram).
- **A border can be thicker or thinner**: `border: (color: #d2904e, thickness: thick)`, mirroring the line's bracket. A thick border is drawn inside the box, and the box grows to keep its padding, so it may move what is placed beside it. See [A border's bracket](#a-borders-bracket).
- **A box can be lined up with something inside a box placed against it.** `node a "Node A"  even with b.1` with `node b "Node B" right of a` used to be refused, "nothing anchors the diagram", because `right of a` also centered B on A. That centering now gives way, as it already did to a placement written on B itself, and B goes where B.1 is level with A.

**0.20.0**

- **`stays above`, `stays below`, `stays left of` and `stays right of`** keep a child placed in its box's corner clear of the other children: `node laptop.mark  icon: laptop  inside laptop top-right  stays above laptop.photos`. The laptop stays in the corner, and the box makes room. See [Against its own parent](#against-its-own-parent).
- **Breaking: a corner and a sibling saying the same axis are refused.** `node c.j "j"  inside c top-right  right of c.k` used to be centered between the two, neither in the corner nor beside `c.k`, straddling the box's edge. The error offers `right of c.k  inside c top` to sit beside `c.k`, and `stays right of c.k` to keep the corner. The same goes for `inside c top-right  above c.k` up and down.
- **A new finding, `node-overflow`**: a child placed in its box's corner or against its side that the box has no room for there, such as `node drive.mark  icon: hard-drive  inside drive top-right` on a box one line tall. It used to run out of the box with nothing said.
- **A child in its box's corner that covers one of the box's other children is reported** as `node-overlap`, with the `stays` that would keep it clear. Being placed `inside` a box used to excuse it from covering anything in that box, not only the box.
- **A child beside a sibling and against its parent's top stays inside the parent.** `node c.j "j"  right of c.k  inside c top` used to be drawn wholly outside `c`, with nothing reported. Being against the parent's top only measures its height from the finished box; across, the box holds it like any other child.
- **Breaking: a hex color without its `#` is refused.** `fill: 444444` used to be passed to the viewer as is, which drew nothing. The error says to write `#444444`.
- **The playground saves a PNG** with Save PNG, at twice the picture's size, in the fonts the page shows it in. Download is now Save SVG beside it.

**0.19.1**

- **A copy that states its own `step-out:` or `turn:` keeps it.** Lines between the same two sides of the same two boxes fan into lanes, and each used to be drawn as the first one's shape shifted over, so a `step-out:` or `turn:` written on any later line was ignored. A line naming either is now drawn as written and leaves the fan, and so does a line named in its side's `right-edge-order:` list. Where that puts two lines on one run, it is reported as `edge-overlap`. Prompted by #19.
- **Errors and findings name a named line by its name**, as written: `line e2 b.1 -- b.2 runs on line e1 b.1 -- b.2`. Two lines between the same boxes used to read identically.

**0.19.0**

- **`reladraw format`** lays a file out again: each statement on one line, neighboring statements with the same keyword lined up in columns, comments kept beside what they are about. No word is respelled, and the result is checked to draw what the original did. `--check` fails on a file that would change, and `.reladraw-format` holds a project's settings; `reladraw format --init` writes one with every setting explained. `reladraw format -` reads standard input and prints the result, for editors. A long statement can wrap past a width (`wrap-at`) or go one clause to a line (`clause-per-line-at`), and `clause-order` puts placements and keys in a chosen order. The playground has a Format button (Shift+Alt+F, undone with Ctrl+Z) and a panel for its settings, which can copy them as a `.reladraw-format`. Spacing inside a clause is evened out too: `gap:tight` becomes `gap: tight`, `( gap: tight )` becomes `(gap: tight)`. Prompted by #14, where a long statement was hard to read in a plain editor.
- **A comma may touch the next word or stand apart from both.** `(corners: rounded,path: square)` used to be refused with "`corners` has no value", and `(at: start , above edge)` was refused in a text's bracket; both now read as `rounded, path:` and `start, above` do.
- Breaking, and missing from this list when 0.19.0 shipped: a name may no longer contain `,`. `node a,b` used to declare a node called `a,b`; the comma now ends the name, so the file is refused. Added after the fact, from #23.
- **The playground opens and saves `.reladraw` files**, with Open… and Save… above the source. Save suggests the name of the file last opened or saved; Chrome and Edge ask where to put it, other browsers save it with the downloads. Opening a file over edits that haven't been saved to one asks first.
- **The playground's error message can be copied**, with a Copy button beside it or by selecting it. Only the underlined line number jumps to the line now; a click anywhere on the message used to, which took a selection away.
- **The playground no longer fails on some diagrams with 0.18.0's shapes**, which stopped with "insidePolygon is not defined". The command line was unaffected.
- **The agent skill checks it matches the installed tool.** It compares its own version with `reladraw --version` and tells the user which of the two to update.

**0.18.0**

- **More shapes, for flowcharts and the rest** (#18): `diamond`, `pill`, `parallelogram`, `hexagon`, `trapezoid`, `triangle` and `cylinder`, named for how they look, and the flowchart standard's shapes that have no geometric name as `flow-` and what they mean, from `flow-subprocess` and `flow-delay` to `flow-collate`. A shape's settings go in a bracket after its name: `shape: parallelogram (slant: 2, lean: left)`, `shape: cylinder (lying)`, `shape: document (fold: 1.5)`.
- **A shape grows to hold its text at its middle**, and a stated `width:` and `height:` stretch it. Its sides are the stretches of outline round its points, so `from: right` leaves a diamond from its right point.
- **A circle given a `width:` and a `height:` that differ is an ellipse.** It used to stay round and say nothing about the height.

**0.17.1**

- **`reladraw --version`**, or `-v`, prints the version.
- **The playground waits for a pause in typing** before it redraws a diagram that is slow to draw, so the keystrokes aren't held up behind it. A quick one still redraws on every keystroke. Suggested in #6.

**0.17.0**

The redesign. The tool no longer decides anything the file doesn't say: a gap is exact, nothing moves a box to make room, lines are straight unless told and go only where they are told, and anything that may not read as meant is drawn as written and reported as a finding. Almost every diagram written for 0.16.0 needs changes; the table below gives each old spelling and what to write instead.

Breaking, in how things are drawn:

- **Gaps are exact.** A gap used to be a minimum that other things could widen. Now it is the distance, and nothing widens it.
- **The gap words changed size**, and a number is in the file's unit, not pixels. `tight`, `normal` and `wide` were 24, 56 and 110 pixels; they are now 2, 4 and 8 units of 12 pixels (24, 48 and 96). `gap: 12` was 12 pixels and is now 144; write `12px`, or `1`.
- **Nothing pushes overlapping boxes apart.** Two boxes placed on one spot are drawn there and reported as `node-overlap`.
- **Identical placements no longer make a list.** Three nodes `right of hub` used to stack into a column; now they sit on one spot, reported. Put them in a container with `layout: column`.
- **A container's unplaced children no longer stack.** A container needs `layout: column` or `row`, or exactly one unplaced child with the rest placed against it.
- **A child placed against its parent's side no longer grows the parent.** It is placed against the finished box.
- **Opposite placements no longer push their targets apart.** `right of a  left of b` centers the box in the space already there.
- **A line's text no longer makes room for itself**, and no longer slides off other texts. It sits at the middle of its line unless placed, and overlaps are reported.
- **The patch behind a line's text takes the color beneath it**, such as a container's fill, where it was always the page's color and showed as a dark box on a tint. `fill:` in the text's bracket sets it, `none` for none.
- **A deck is a container, `layout: deck`, and its cards are its children**, the front one first, so each card has a name and the deck is the whole stack. `node drive "Drive 1"  deck: "Drive 2" "Drive 3"` is written `node drive ""  layout: deck  cards: "Drive 1" "Drive 2" "Drive 3"`, and a front card that holds things is written out with every card as a child. `deck:` is refused, quoting the new form.
- **Lines are straight by default**, `path: straight`. They were curved. `default edge  line: (path: curved)` keeps the old look.
- **Lines no longer find their way round boxes.** A line goes straight, or square or curved along a route read off its own two boxes, and through anything in between, which is reported. `via:` says where it goes. Lines no longer take lanes from each other; copies of one line still fan.
- **A line with no side named meets the side facing the other box.** It used to aim at the other box's center; `from: center` does that.
- **A line out of a side flush against another box, or between two touching boxes, is drawn and reported**, where it used to be refused.
- **A container's title is centered along its top.** It was at the top left; `(inside top, align: left)` keeps that.
- **A container inside a container is a shade lighter** (darker on a light theme) than the one it sits in. It used to take the same fill, so only a faint border told them apart. `fill:` sets it as before.
- **A badge is part of the label.** The text and its picture are placed as one unit, so a badged box with nothing else in it draws as a leaf, and `badge:` is allowed on `default leaf` and `default node`.
- **A text's `size:` number and a line's `thickness:` number are multiples of normal.** `size: 22` used to be 22 pixels, and is now 22 times normal, with no error; write `size: 22px`. `thickness: 3` likewise; write `3px`.
- **The command takes a verb**: `reladraw render diagram.reladraw`. The bare form is refused.

Breaking, in spelling:

| 0.16.0 | now |
|---|---|
| `level with a`, `top level with a` | `even with a`, `top even with a` |
| `gap: wide` on a node | in the placement's bracket: `right of a (gap: wide)`, or `8 right of a` |
| `contents: (widths: match, align: center)` | `layout: column (widths: match)`; `gather-children: center` for where the group sits |
| `align:` in a layout's bracket | `align-children:` in the bracket, or `gather-children:` on the box |
| `below of a`, `left a` | `below a`, `left of a` |
| `edge a -> b  between c and d` | `via: between c and d` |
| `edge a -> b  between c and d vertically` | `via: between c and d`, or `via: through r horizontal` through a named region |
| `edge a -> b  below c` | `via: c bottom` |
| `edge a -> b  above c`, `left of c`, `right of c` | `via: c top`, `via: c left`, `via: c right` |
| `"Title" (at: top-left)` on a node | `(inside top, align: left)` |
| `(at: center)` on a container's text | `(center)` |
| `(at: …)` on a leaf's text | nothing; a leaf's text is centered, or `(inside top)` and the other sides |
| `reladraw diagram.reladraw` | `reladraw render diagram.reladraw` |
| `size: 22` | `size: 22px` |
| `thickness: 3` | `thickness: 3px` |
| `gap: 12` | `gap: 12px`, or `1` |
| `from:` or `to:` in a style, which did nothing | on each edge: `edge a -> b  from: right  to: left` |
| `node drive "Drive 1"  deck: "Drive 2" "Drive 3"` | `node drive ""  layout: deck  cards: "Drive 1" "Drive 2" "Drive 3"`; a front card holding things is written as a child, `node drive.1 "Drive 1"`, and so is every card |

New:

- **Points and regions.** `between a and b`, `down from a and left from b`, `up from c and even with d top`, `2 below c bottom`, named with `point` and `region`, usable anywhere a position is.
- **Waypoints.** `via:` lists the places a line passes: a side, a point, a box, a region, a leg of another line. Legs can be named.
- **Square and curved routes** read off a line's own two boxes, with `turn:`, `step-out:` and `curve:`.
- **Line ends at points**: `from: bottom-center`, `to: left 3/4 down`, `from: center`, an end on another line, `straight down`, and a line's place among others on a side, `to: top, right of z`.
- **A line's end even with another thing**: `from: right, even with cat1` leaves the right side level with `cat1`, and heads straight out. Lines out of a tall box can each run level with a box beside it without working out fractions of its height. A height that misses the side is refused.
- **Named lines** and points on them: `req start`, `req end`, `req at 1/3`.
- **A line between points and regions**: `edge a -> b` where `a` and `b` are named points, regions or boxes, in any mix, guide lines included. A point end is exactly on the point; a region end is like a box's.
- **Bundles**, parallel, collapsed or fanned, with a stated `order:`; a bundle between two boxes routed as a line is, `bundle logs  web -> ops  from: bottom  to: top  line: (path: square)`, its lines side by side the whole way; `edge each child of a -> b`, and lines to several ends, `edge a -> b, c, d`.
- **Texts on lines placed** along the line, on a leg, on its longest level piece, by a box, or beside the line, and turned with `reads:`; the patch behind one takes `fill:` and `padding:`.
- **A line from a box back to itself**, as a loop round a side: `edge job -> job  from: left  to: right  via: job top  line: (path: square)`.
- **Placing across containers**: a child may be placed against a box outside its container, `node host.bin  top even with cat0`, and a container whose children are placed that way, with none unplaced, goes where they put it.
- **A direction beside a pin**: `below trx  top even with cat0  bottom even with nice` keeps `below` for lining up under `trx` and checking it holds, and takes how far down from the pins.
- **The order of the lines on a side, listed on the box**: `node a  right-edge-order: ae, ad, ac`. A line's own `below ae` works on `from:` as on `to:`, and several form one chain whatever order they are written in.
- **`straight` from a spot on its side**: `from: right 1/4 down  straight right` leaves from that spot rather than the side's middle.
- **A curved line runs straight under its arrowhead**, so it goes into the head along its axis instead of bending out of its side.
- **The dark theme's `theme-secondary-subtle` is quieter**, `#311b1b` where it was `#460000`, mixed toward the page as every other theme's is; the deep red glared across a venn's whole set.
- **One side's padding**: `padding-right: 4`, and `padding-top:`, `padding-bottom:`, `padding-left:`, over `padding:` on that side, on a box or a region.
- **A text running out of its container is reported**, as `text-overlap`, naming the side and how far: a text never moves a border, so the room is the writer's to make.
- **A venn's sets lined up by their tops or bottoms**: `layout: venn (align-children: top)`, or `top even with` on either set, which draws the same.
- **A venn's set staggered**: `top even with 6 below phases.design top` sits it 6 units lower than the other set; with `heights: equal` the two stay the same height.
- **`heights: equal` gives a venn's sets the same top and bottom**, where before the shorter grew about its middle, so with `align-children: top` its top rose out of line.
- **A line's text lined up with a box on one axis**: `"a > b" (left even with a right)`, its other axis left where the line put it.
- **A line's text placed by a box as a box would be**: `"ack" (2 above service)` centers the text over `service`, two units up, off the line if need be; `(above service, on the line)` keeps it on the line, where the line passes above `service`. Before, `(above service)` meant the second; a file that relies on that adds `, on the line`.
- **The axis named in front of `even with`**: `x even with a` shares `a`'s middle across, on a box or a line's text; `y even with a` is the bare `even with a` said outright.
- **Exact placement**: a distance in front (`2 right of a`), part against part (`center 12 right of a center`), two distances (`3 below and 2 right of a`), a fraction along a side (`right of server 3/4 down`), a fraction of a box (`top even with 3/4 down a`), and a part of the target (`top even with a bottom`).
- **Sizes**: `width:`, `height:` and the four limits, from numbers, measurements of other boxes, sums, spans and `larger of`.
- **Layouts**: `layout: column` and `row`, with `gap:`, `widths:`, `align-children:` and `centers:`; `gather-children:` on any container.
- **Titles placed** against any side, inside, on or outside the border, or against the box's own children, centered between two with opposite placements, and turned with `reads:`; `heading:`; `join-with:`, which a child placed only against a title its side words place takes without saying so.
- **A point's and a region's text**: `point mid "halfway" (above-right)`, `region trust "trust boundary" (inside top)`.
- **A region's fill is drawn at half opacity**, stated or not, so overlapping regions show both; `opacity:` from `0` to `1.0` says otherwise.
- **Invisible containers**: `shape: none` with children.
- **Square-cornered boxes**: `corners: sharp` on a node, a style or a default draws a box's corners square, a document's too, fold aside. Boxes are still rounded unless told, so no existing diagram changes. A circle refuses it, having no corners.
- **`padding:`** on a box or region.
- **Guides**: `guide` before any node, line, point or region, shown with `--guides`, the playground's Guides box, or `diagram guides: show`.
- **Drawing order**: `depth: behind a`, `depth: in front of a`.
- **Findings**, eight kinds, printed one per line, with `reladraw check`, `checks:`, `--checks` and `--no-checks`. In the playground, a Check button lists them under the diagram.
- **Numbers**: `px` on any number, a number starting at its decimal point (`.5`), and `size:` and `thickness:` as multiples.

**0.16.0**

A name containing `:` or `;` is now refused; nothing else that worked is. No example diagram draws differently.

- A key may be written against its value: `gap:tight` is `gap: tight`, and `(gap:wide)` and `line:(color:red)` work too. The amount of whitespace never mattered, and now none counts as an amount.
- Breaking: a name may no longer contain `:` or `;`. A colon now makes the word before it a key, and a semicolon is reserved. `node a:b` used to declare a node called `a:b`, and is now refused with an error saying why.
- `right of a, gap: tight` names the comma as the mistake. A comma after a target promises another, and the error used to blame `tight`, two words further on.

**0.15.1**

No syntax changes, and no file that worked is refused. No example diagram draws differently.

- A fix: many copies of one line slowed down sharply past fifty-five. With fifty-six or more copies of `edge a -> b  from: left  to: right`, the ends on each side sat under half a pixel apart, and every copy was then routed on its own instead of being drawn as a copy, so sixty took five and a half seconds. They now draw as copies however close their ends sit, and sixty take under a second.

**0.15.0**

No file that worked is refused. No example diagram draws differently.

- Icons of your own. `icon crate """<svg …>…</svg>"""` declares one from pasted SVG, or `icon crate "./crate.svg"` from a file, and `icon: crate` and `badge: crate` then use it like a built-in. One with a built-in's name replaces it. See [Your own icons](#your-own-icons).

**0.14.4**

No syntax changes, and no file that worked is refused. No example diagram draws differently.

- Faster: lines steered with `between` in a busy diagram. When looking for its way, such a line didn't account for the gap it still had to pass through, so it searched much of the diagram before finding it. A test diagram with four of them among forty-four other lines drew in 6.8 seconds, and now draws in about 5.5.

**0.14.3**

No syntax changes, and no file that worked is refused. No example diagram draws differently.

- A fix: many curved lines into one side could hang the page. With twenty-two copies of `edge a -> b  from: right  to: left`, some lines had no room left to curve before the arrowhead, and the tool kept trying ever smaller curves thousands of times. It now stops at the smallest, and the same file draws in a tenth of a second.

**0.14.2**

No syntax changes, and no file that worked is refused.

- Many copies of one line draw far faster. Lines with the same two ends, the same sides, the same clauses and no text are now drawn as one line and its copies, each a lane further out, instead of each finding its own way round the copies before it. Fifteen copies of `edge a -> b  from: left  to: right` took about a third of a second and forty took two and a half; forty now take half a second. Where such copies used to split, some going over the top and some underneath, they now stay together. A copy that would run into a box or cross a line the first one does not is still found as before.
- Curved lines in busy diagrams draw faster. No picture changes.

**0.14.1**

No syntax changes, and no file that worked is refused.

- Diagrams with many lines draw far faster. Since 0.13.0, the time to find the lines' ways grew much faster than the number of lines: a tangled diagram of 45 boxes and 48 lines took over half an hour. It now takes a few seconds, and ten lines take under one. No example diagram draws differently.
- After every line is placed, lines that cross are placed again in the other order, to cross fewer. That now stops after as many attempts as there are lines. In a very tangled diagram a line may cross another where 0.13.0 and 0.14.0 found a way round; `from:`/`to:`, `below` and `between` say where a line should go.

**0.14.0**

One breaking change: on an edge written with `<-`, `from:` and `to:` now name the sides of the first and second names written. They used to follow the arrow, so `disk <- writer  from: bottom` meant Writer's bottom; it now means Disk's. Swap the two on any `<-` edge that names a side. No other file draws differently.

- A line can have no arrowhead: `edge a -- b`, or `edge a - b`.
- Each end of a line can carry a mark: an arrowhead filled or outlined, a dot, a diamond or a bar, written in the arrow (`a o--> b`, `a diamond--arrow b`) or as `from-mark:` and `to-mark:`, which a style can carry. See [The ends and their marks](#the-ends-and-their-marks).

**0.13.0**

No syntax changes, and no file that worked is refused. Lines move: every line that goes round something, and every line with `below`/`above`/`left of`/`right of` or `between`, may be drawn differently.

- A fix, no syntax change. Lines told which side of a node to pass (`below a`) or which gap to go through (`between a and b`) now find their way as every other line does, so they take lanes and keep their distance from boxes, and two lines through one gap no longer cross where they need not. Several identical `below a` lines used to be drawn on one path, reading as one line with three arrowheads, and a `between` line could run a couple of pixels from a box and come into its target down the target's own edge.
- A curved line that goes round something now sweeps through its turns instead of cornering, as widely as the room allows; a line that steps sideways and carries on is one S. `path: square, corners: rounded` is the way to get the cornered look. Existing diagrams with a line going round a box, a clause or a `between` will look different.
- A line with `below`/`left of` clauses that its direct shape already keeps is drawn direct, as a line without them would be, rather than always with corners. Where it does have to turn, it takes the fewest turns that keep every clause; the old "across first, then down" rule no longer decides. A line told `below m` that would otherwise never reach M's underside is now sent round under M.

**0.12.0**

- Diagrams can be written straight into a web page. Load `dist/element.js` from the package, and each `<reladraw-diagram>` element is drawn in place from the source inside it, with `theme=` choosing the colors. See "In a web page" in the README.

**0.11.1**

- Several diagrams inlined into one web page no longer lose their arrowheads. Every drawing used to name its arrowheads the same way, so a page took them all from the first drawing, and drew none when that drawing was hidden. The gaps where lines cross were named the same way, so a second drawing's lines were cut where the first drawing's crossed. Each drawing's names now carry a prefix of its own, taken from the drawing, so the same source still gives the same SVG.

**0.11.0**

- A line never passes through a box. Every edge takes the shortest way between its ends that goes through none, and goes round whatever is in its way, including edges that name no side. This replaces the separate rules for lines going over a row, turning back and going round a node behind, which kept missing cases; a fan of three from one side into a column was the latest.
- Of two ways round that are equally short, the line goes over the top; otherwise the shorter way wins. It used to go over the top always.
- A curve finishes straight at an arrowhead, so the head points square into its side. Most diagrams with a named side look slightly different.
- Where two lines cross, the later one now breaks for a short gap, as though it passed underneath. It used to draw straight across; `crossing: none` keeps that.
- Lines that turn down the same gap, such as two into one side of a box, take a lane each in the order that keeps them from crossing, instead of curving across each other.
- A line's text no longer lands on another line's text: where two would overlap, the later one slides along its own line to the nearest clear spot.
- **Breaking:** a line whose named side is flush against another box, with no way out, is refused with the reason. It used to be drawn through the box.

**0.10.0**

- A statement may continue onto the lines after it by indenting them. An error in such a statement names the line the mistake is on.
- **Breaking:** indentation used to be ignored, so an indented `node` line was a statement of its own. It now continues the statement above and is refused, with a message saying to remove the indentation.

**0.9.0**

- Theme colors: `theme-page`, `theme-text`, `theme-muted`, `theme-fill`, `theme-border` and `theme-line` name the theme's own color for each part, and `theme-primary` and `theme-secondary`, with `-subtle` and `theme-on-` forms, name its two accents. Any attribute that takes a color takes them, and they follow the theme when it changes, so a diagram colored with them reads in light and dark themes alike.
- A box with a theme fill and no text color of its own gets text that reads on that fill.
- **Breaking:** `muted` is now `theme-muted`. `color: muted` is refused with the new name.
- The examples use theme colors where they used to hand-pick colors for a dark page, so they read in every theme.
- A fourteenth theme, `vesper`, from [Vesper](https://github.com/raunofreiberg/vesper).

**0.8.1**

- A fix, no syntax change. An edge naming a side at both ends could be drawn through one of its own nodes in two cases. With the nodes stacked and the sides at right angles, such as `from: bottom  to: left`, the line went down past the lower node and came back up through it; it is now one curve round the corner. With both ends naming the same side, such as `from: left  to: left`, the line ran straight through the node behind; it now goes over the top of that node, or round the right in a column. Existing diagrams with such an edge will look different, and correct.

- A fix, no syntax change. Children of a container stack close together, and an edge with no text between two of them used to get only that step, so it drew as an arrowhead with no line behind it. The gap now widens to show a short run of line behind each head, as an edge with text already did for its text. Existing diagrams with such an edge will look different, and correct.

**0.8.0**

- `shape: circle`. A circle is sized to hold its text and is always round. Edges on one of its sides spread round that quarter of the circle, and a corner of it is the point on the circle halfway round. It does not yet take a badge, a deck or a node placed against its own edge. Nothing that already renders changes.

**0.7.1**

- A fix, no syntax change. An edge with `line: (path: straight)` and a clause such as `below m` could draw its text on top of `m`. The line now bends through the room left for the text, so the text sits clear of the node. Existing diagrams with such an edge will look different, and correct.

**0.7.0**

- `line:` takes a bracket for everything about how the line is drawn: `path: curved | square | straight`, `corners: sharp | rounded`, `crossing: none | arc | gap | square`, `pattern: solid | dashed | dotted | dash-dot` and `thickness: thin | normal | thick` or a number. `line: red` still works, as the short form of `line: (color: red)`. Every default is how lines were drawn before, so no existing file changes.

**0.6.0**

- An edge whose ends face away from each other, such as `from: left  to: right` with the far node to the right, goes around instead of through its own nodes: through the gap between them if there is room, over the top of the row if not. Several over one row take a lane each. Sides at right angles, such as `from: left  to: top`, go around the same way when one faces away.
- `above`, `below`, `left of` and `right of` on an edge say which side of a node the line passes: `edge a -> b  below c`. Any number, one per node; one naming several nodes covers the stretch between them too. One edge may mix the two kinds, `below m  left of n`, and the line turns between them as often as they need. Clauses that cannot all be drawn are refused with the reason.

**0.5.0**

- Named themes: `diagram theme: nord`, one of thirteen, and `--theme` on the command line to render a file in another without editing it. The playground has a theme picker, which writes the `theme:` line into the source.
- `diagram text: (color: …)` sets every text's color at once.
- `default node | leaf | container | edge` sets what every thing of that kind looks like unless it says otherwise.

**0.4.0**

- A node with any children takes the theme's container colors, however the children are placed. A node with a `badge:` or a single child in a corner now draws as a container too; in 0.3.0 only a node with a title band did. Its text still sits where it did. Say `fill:` and `border:` to keep one looking like a leaf.
- A text's `size` takes a plain number of pixels beside `small`, `normal` and `large`: `(size: 22)`.
- **Breaking:** `deck` is an attribute of the node, not a statement. `deck drive "Drive 2" "Drive 3"` is written `deck: "Drive 2" "Drive 3"` on `node drive`, and the old statement is an error that quotes that line back. It is refused on a picture and on a `shape: none` node, where the statement used to draw nothing.
- **Breaking:** a key written twice on one statement is an error that quotes both values — `fill: red  fill: blue`, `style:` twice, or the same property twice inside one set of brackets. In 0.3.0 one of the two was dropped in silence. A node's own word overriding its style's is unaffected.
- `style:` takes a list, `style: equipment, critical and alarm`, applied in order with a later style winning where two set the same key.

**0.3.0** — the vocabulary, reworked in one breaking version so there is one migration rather than five.

- `box` is `node` and `link` is `edge`. The string on either is its *text*; "label" is not a word the language has.
- A node's **body** is `shape: rectangle | document | none` or `icon: <name>`, and writing both is an error naming both. `note` is gone — a note is `node … shape: none`. `shape: instance` is gone — the icon is `cube`, and a node drawn as one is `icon: box`.
- A node drawn as a picture and given no text of its own shows none. A node with a body still falls back to its name.
- The decoration icon is `badge:`, which freed `icon:` for the body. It is a shorthand for a child placed beside the text, so a container's badge now sits beside its title rather than in the far corner. It is refused on a picture and on a `shape: none` node, where it used to draw nothing.
- A placement may target a *part* of a node — its text, a side or one of nine named points — with `inside`, `outside` and `on` reading a direction off it.
- Everything a text says about itself is in the brackets after it — `color`, `size`, `wrap`, `align`, `at`. The top-level `size:`, `wrap:`, `align:` and the text color `text:` are gone; a style says them as `text: (…)`. `at:` grew from two positions to the nine.
- `subtext:` is gone, replaced by inline markup `[style]word[/style]`, which names a style and reaches a word anywhere in a text. `\[` escapes a literal bracket.
- `align: widths` is `contents: (widths: match)`, and the same brackets take `align:` for where the block of contents sits.
- `url:` is new: a destination on a node or an edge.
- Attributes and placements may be written in any order after the text.

**0.2.0** — `stroke:` split into the part it colors (`border:`, `line:`, and the text's own color); `width:` became `wrap:`; every attribute is refused by name on a kind that has no use for it, where an unknown one used to be parsed and dropped.

**0.1.0** — first published version.
