# Design Guidelines: Joint Calendar App

## Design Approach
**Selected Approach:** Design System + Reference-Based Hybrid
- **Primary Reference:** Google Calendar, Notion Calendar, Apple Calendar
- **Design System Foundation:** Material Design principles for calendar components
- **Rationale:** Calendar applications require familiar, proven interaction patterns while maintaining visual polish. Users expect intuitive date navigation and entry management.

## Core Design Principles
1. **Clarity First:** Prioritize readability and quick information scanning
2. **Couples-Centric:** Design for shared use with clear entry ownership
3. **Efficient Actions:** Minimize clicks for common tasks (create, edit, view)
4. **Consistent Structure:** Maintain predictable layouts across views

---

## Typography System

**Font Families:**
- Primary: Inter (Google Fonts) - for UI elements, buttons, labels
- Secondary: Libre Baskerville (Google Fonts) - for entry titles and dates (adds warmth)

**Type Scale:**
- Page Headers: 2xl (24px), semibold
- Calendar Month/Year: xl (20px), bold
- Entry Titles: lg (18px), medium
- Body Text/Descriptions: base (16px), regular
- UI Labels/Meta: sm (14px), medium
- Calendar Day Numbers: base (16px), medium
- Selected/Today indicators: base (16px), bold

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 or p-6
- Section gaps: gap-4 or gap-6
- Margins between major sections: mb-8
- Tight spacing (calendar cells): p-2
- Icon spacing: mr-2 or ml-2

**Container Strategy:**
- App wrapper: max-w-7xl mx-auto px-4
- Calendar view: Full container width
- Entry detail/forms: max-w-2xl mx-auto
- List view items: Full width with internal max-w-4xl

**Grid Systems:**
- Calendar grid: 7-column grid (days of week)
- Desktop entry list: Single column
- Mobile: Stack all elements vertically

---

## Component Library

### Navigation & Header
**Top Navigation Bar:**
- Logo/App name (left): "OurCalendar" with heart icon (Font Awesome: fa-heart)
- View toggles (center): "Month View" | "List View" - segmented control style
- User indicator (right): User initials in circle + dropdown for logout
- Height: h-16, sticky positioning
- Bottom border for separation

### Calendar Month View
**Month Header:**
- Large month/year display (center)
- Previous/Next month arrows (Heroicons: chevron-left, chevron-right)
- "Today" button (right)
- Padding: py-4

**Calendar Grid:**
- 7-column layout for days of week
- Day headers: Uppercase, tracking-wide, text-sm
- Date cells: Aspect ratio 1:1 for squares on desktop, flexible on mobile
- Cell padding: p-2
- Current day: Bold border outline
- Entry indicators: Small dots or badges showing entry count
- Click anywhere on cell to view day details

**Entry Previews in Cells:**
- Truncated entry titles (max 2 lines)
- Tiny user indicator badge
- Stack up to 3 entries, show "+N more" if overflow

### List View
**Entry Cards:**
- Card structure with rounded-lg borders
- Padding: p-6
- Spacing between cards: gap-4
- Left accent bar indicating user ownership (thick 4px border-l-4)

**Card Content:**
- Date badge (top-left): Rounded badge with month abbreviation + day number
- Entry title: Text-lg, font-medium, mb-2
- Body preview: Text-base, line-clamp-3, text-opacity-70
- Meta row: User name • Edit/Delete action links
- Spacing: Stack with gap-2

### Entry Creation/Edit Modal
**Modal Structure:**
- Centered overlay with backdrop blur
- Modal card: max-w-lg, rounded-xl
- Padding: p-8
- Shadow: Large drop shadow

**Form Layout:**
- Title input: Full width, text-lg, border-b only (minimal style)
- Date picker: Calendar icon + formatted date display (clicking opens native date picker)
- Body textarea: min-h-48, border-rounded, resize-vertical
- Button row (bottom): Cancel (text button) + Save (primary button), justify-between
- Input spacing: gap-6

### Action Buttons
**Primary Button:**
- Padding: px-6 py-3
- Rounded-lg
- Font: text-base, font-medium
- Icons: Use Heroicons (plus, check, etc.)

**Secondary/Text Buttons:**
- Padding: px-4 py-2
- Rounded-md
- Font: text-sm, font-medium

**Floating Action Button (FAB):**
- Fixed bottom-right: fixed bottom-8 right-8
- Large circle: w-14 h-14
- Plus icon (Heroicons: plus)
- Shadow-xl for elevation

### Empty States
**No Entries State:**
- Centered content: max-w-md mx-auto text-center
- Calendar illustration icon (Font Awesome: fa-calendar-xmark) at 4xl size
- Heading: "No entries yet"
- Subtext: "Create your first shared memory"
- CTA button: "Create Entry"
- Padding: py-16

### Date Picker Component
**Inline Calendar Selector:**
- Mini month grid (same 7-column structure)
- Compact cells: p-1
- Selected date: Filled circle background
- Date range hover effects
- Navigation arrows minimal and tight

### User Authentication
**Login Screen:**
- Centered card: max-w-md mx-auto
- Vertical stack with gap-6
- App logo/name at top
- "Continue with Replit" button (full width)
- Bottom text: "Shared calendar for couples"
- Minimal, focused layout

---

## Responsive Behavior

**Desktop (lg and above):**
- Calendar: Full 7-column grid visible
- Entry modal: Centered with max-w-lg
- Navigation: Horizontal layout

**Tablet (md):**
- Calendar: Full grid maintained
- Reduce padding to p-4
- Entry cards: Full width

**Mobile (base):**
- Calendar: Compact grid, smaller text
- Month view: Show abbreviated day names (S M T W T F S)
- Entry cards: Reduce padding to p-4
- FAB: Slightly smaller (w-12 h-12), bottom-6 right-6
- Navigation: Stack view toggles if needed
- Modal: Full screen with slide-up animation

---

## Interaction Patterns

**Entry Creation Flow:**
1. Click FAB or date cell → Modal appears
2. Pre-fill date if cell clicked
3. Focus title input immediately
4. Save creates entry and closes modal
5. New entry appears in calendar/list

**Entry Editing:**
1. Click entry card/preview → Detail view or inline edit
2. Edit/Delete icons visible on hover (desktop) or always visible (mobile)
3. Confirmation dialog for deletion

**View Switching:**
- Toggle between Month/List preserves selected date
- Smooth transition, no page reload

**Calendar Navigation:**
- Arrow keys navigate dates (desktop)
- Swipe gestures for month navigation (mobile)

---

## Accessibility

**Form Inputs:**
- All inputs have visible labels
- Placeholder text for guidance
- Error states with clear messaging
- Focus indicators on all interactive elements

**Keyboard Navigation:**
- Tab order: Header → View toggle → Calendar grid → Entries
- Arrow keys navigate calendar dates
- Enter/Space to select dates
- Escape to close modals

**Screen Reader Support:**
- Semantic HTML (nav, main, article tags)
- ARIA labels for icon buttons
- Date announcements in calendar grid
- Entry count announcements

---

## Icon Library
**Selected Library:** Heroicons (via CDN)
- Plus icon (entry creation)
- Chevron left/right (navigation)
- Pencil (edit)
- Trash (delete)
- Calendar icon
- User circle (profile)
- X mark (close modals)

---

## Images
**No hero image needed** - This is a utility application. Users should land directly on the calendar interface.

**Optional decorative elements:**
- Empty state illustration (can use icon instead)
- Login screen subtle background pattern (geometric, low opacity)