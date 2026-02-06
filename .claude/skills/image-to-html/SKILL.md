---
name: image-to-html
description: Analyze a screenshot or design mockup and convert it to clean HTML/CSS code. Use when you need static HTML representation of a design.
disable-model-invocation: true
user-invocable: true
argument-hint: [image-path or paste image]
---

# Image to HTML

Analyzes UI screenshots/mockups and generates clean HTML + Tailwind CSS code.

## Usage

```
/image-to-html                    # Then paste/attach image
/image-to-html ./designs/page.png # Analyze specific file
```

---

## Workflow

### Step 1: Validate Image Input

**Check image is provided and valid:**

| Condition                  | Action                                                           |
| -------------------------- | ---------------------------------------------------------------- |
| No image provided          | STOP: "Please provide an image (paste, drag-drop, or file path)" |
| Invalid format             | STOP: "Unsupported format. Use: PNG, JPG, JPEG, WebP, GIF"       |
| Image too small (<100px)   | WARN: "Image is very small. Analysis may be limited."            |
| Image corrupted/unreadable | STOP: "Cannot read image. Please provide a valid file."          |
| Screenshot of code         | STOP: "This appears to be code, not UI."                         |

### Step 2: Visual Analysis

Examine the image and identify:

```
┌─────────────────────────────────────────────────────────────┐
│                     VISUAL ANALYSIS                          │
├─────────────────────────────────────────────────────────────┤
│  1. Page Structure                                          │
│     - Header, main content, footer, sidebar                 │
│     - Grid/flex layout patterns                             │
│     - Sections and containers                               │
│                                                             │
│  2. Elements Detected                                       │
│     - Headings (h1-h6)                                      │
│     - Paragraphs and text blocks                            │
│     - Images and icons                                      │
│     - Links and buttons                                     │
│     - Lists (ul, ol)                                        │
│     - Forms and inputs                                      │
│     - Tables                                                │
│     - Cards and containers                                  │
│                                                             │
│  3. Visual Styling                                          │
│     - Colors (background, text, borders)                    │
│     - Typography (font sizes, weights)                      │
│     - Spacing (padding, margins, gaps)                      │
│     - Borders and shadows                                   │
│     - Border radius                                         │
│                                                             │
│  4. Layout Details                                          │
│     - Flexbox or Grid usage                                 │
│     - Alignment (center, start, end)                        │
│     - Responsive hints                                      │
└─────────────────────────────────────────────────────────────┘
```

### Step 3: Ask Clarifications

| Ambiguity            | Question                                               |
| -------------------- | ------------------------------------------------------ |
| Multiple sections    | "Should I generate the full page or specific section?" |
| Unclear text         | "I can't read the text clearly. What does it say?"     |
| Theme unclear        | "Is this light mode or dark mode?"                     |
| Responsive behavior  | "Should this be responsive? Mobile-first?"             |
| Interactive elements | "What happens when buttons/links are clicked?"         |

### Step 4: Generate HTML Structure

Create semantic HTML structure:

```html
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Page Title</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body>
        <!-- Header -->
        <header class="...">
            <nav>...</nav>
        </header>

        <!-- Main Content -->
        <main class="...">
            <section>...</section>
        </main>

        <!-- Footer -->
        <footer class="...">...</footer>
    </body>
</html>
```

### Step 5: Apply Tailwind CSS Classes

Map visual styles to Tailwind classes:

```
## Style Mapping

### Colors
| Element      | Visual    | Tailwind Class          |
| ------------ | --------- | ----------------------- |
| Background   | White     | bg-white                |
| Text         | Dark gray | text-gray-900           |
| Primary btn  | Blue      | bg-blue-500 text-white  |
| Border       | Light     | border border-gray-200  |

### Typography
| Element   | Size   | Weight | Tailwind Classes          |
| --------- | ------ | ------ | ------------------------- |
| Heading 1 | ~32px  | Bold   | text-3xl font-bold        |
| Heading 2 | ~24px  | Semi   | text-2xl font-semibold    |
| Body      | ~16px  | Normal | text-base                 |
| Small     | ~14px  | Normal | text-sm text-gray-600     |

### Spacing
| Element       | Value  | Tailwind Class |
| ------------- | ------ | -------------- |
| Container pad | ~24px  | p-6            |
| Section gap   | ~32px  | space-y-8      |
| Element gap   | ~16px  | gap-4          |

### Layout
| Pattern      | Tailwind Classes                        |
| ------------ | --------------------------------------- |
| Centered     | flex justify-center items-center        |
| Sidebar      | flex (sidebar w-64, main flex-1)        |
| Grid 3-col   | grid grid-cols-3 gap-6                  |
| Stack        | flex flex-col space-y-4                 |
```

### Step 6: Output Complete HTML

Provide the complete, ready-to-use HTML:

```html
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Generated Page</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <div class="container mx-auto px-4 py-8">
            <!-- Generated content here -->
        </div>
    </body>
</html>
```

### Step 7: Accessibility Check

Ensure accessible HTML:

```
## Accessibility Checklist

- [ ] Semantic HTML elements used (header, main, nav, footer, section)
- [ ] Heading hierarchy correct (h1 → h2 → h3)
- [ ] Images have alt text
- [ ] Links have descriptive text
- [ ] Form inputs have labels
- [ ] Color contrast meets WCAG AA (4.5:1 for text)
- [ ] Interactive elements are keyboard accessible
- [ ] Language attribute on html tag
```

---

## Output Format

### 1. Visual Analysis Summary

Brief description of what was detected

### 2. HTML Structure

Semantic outline of the page

### 3. Complete HTML Code

Ready-to-use HTML with Tailwind CSS

### 4. Accessibility Notes

Any a11y considerations

---

## Edge Cases

### Complex Layouts

| Scenario             | Handling                                  |
| -------------------- | ----------------------------------------- |
| Multi-column layout  | Use CSS Grid with responsive breakpoints  |
| Overlapping elements | Use absolute positioning carefully        |
| Sticky header/footer | Add sticky classes with z-index           |
| Carousel/slider      | Note JavaScript needed, provide structure |

### Design Variations

| Scenario         | Handling                                    |
| ---------------- | ------------------------------------------- |
| Dark mode design | Use dark: variants if needed                |
| Mobile design    | Generate mobile-first, add md:/lg: variants |
| Custom fonts     | Note font needed, use closest system font   |
| Custom icons     | Use placeholder or suggest icon library     |

### Content Issues

| Scenario            | Handling                             |
| ------------------- | ------------------------------------ |
| Lorem ipsum visible | Keep placeholder text                |
| Text not readable   | Ask user for actual content          |
| Images in design    | Use placeholder with correct aspect  |
| Data tables         | Generate structure, note data needed |

---

## DOs & DON'Ts

### DOs ✅

- [ ] Use semantic HTML5 elements
- [ ] Apply Tailwind utility classes
- [ ] Make it responsive by default
- [ ] Include meta viewport tag
- [ ] Add alt text to images
- [ ] Use proper heading hierarchy
- [ ] Include Tailwind CDN for easy testing

### DON'Ts ❌

- [ ] Don't use inline styles
- [ ] Don't skip accessibility
- [ ] Don't hardcode pixel values (use Tailwind scale)
- [ ] Don't nest divs unnecessarily
- [ ] Don't forget the doctype
- [ ] Don't ignore mobile responsiveness

---

## Example Output

**Input:** Screenshot of a simple card component

**Output:**

```html
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Product Card</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 min-h-screen flex items-center justify-center p-4">
        <div class="bg-white rounded-lg shadow-md overflow-hidden max-w-sm">
            <!-- Product Image -->
            <img
                src="https://via.placeholder.com/400x300"
                alt="Product image"
                class="w-full h-48 object-cover"
            />

            <!-- Card Content -->
            <div class="p-6">
                <span class="text-sm text-blue-500 font-medium">Category</span>
                <h2 class="text-xl font-semibold text-gray-900 mt-1">
                    Product Title
                </h2>
                <p class="text-gray-600 mt-2 text-sm">
                    Brief product description goes here. Keep it short and
                    informative.
                </p>

                <!-- Price and Action -->
                <div class="flex items-center justify-between mt-4">
                    <span class="text-2xl font-bold text-gray-900">$99.99</span>
                    <button
                        class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    </body>
</html>
```

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│                  IMAGE-TO-HTML FLOW                          │
├─────────────────────────────────────────────────────────────┤
│  1. VALIDATE  → Check image is readable                     │
│  2. ANALYZE   → Identify structure, elements, styles        │
│  3. CLARIFY   → Ask about ambiguities                       │
│  4. STRUCTURE → Create semantic HTML skeleton               │
│  5. STYLE     → Apply Tailwind CSS classes                  │
│  6. OUTPUT    → Provide complete, ready-to-use HTML         │
│  7. A11Y      → Check accessibility requirements            │
├─────────────────────────────────────────────────────────────┤
│                    COMMON PATTERNS                           │
├─────────────────────────────────────────────────────────────┤
│  Container:  container mx-auto px-4                         │
│  Card:       bg-white rounded-lg shadow-md p-6              │
│  Button:     bg-blue-500 text-white px-4 py-2 rounded       │
│  Input:      border rounded px-3 py-2 w-full                │
│  Flex row:   flex items-center gap-4                        │
│  Flex col:   flex flex-col space-y-4                        │
│  Grid:       grid grid-cols-3 gap-6                         │
│  Center:     flex items-center justify-center               │
└─────────────────────────────────────────────────────────────┘
```
