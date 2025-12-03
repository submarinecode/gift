<!-- 4393e0ea-050b-4873-85ac-fa08f34bb1e2 566c31f3-9c94-4a0b-b1fd-d0c7a15d3dba -->
# Gift App Enhancements Plan

## 1. Favicon and Open Graph Meta Tags

**Files to modify:**

- [`app/layout.tsx`](app/layout.tsx) - Add favicon links and Open Graph meta tags
- `[app/gift/[id]/page.tsx](app/gift/[id]/page.tsx)` - Add dynamic OG tags for gift pages

**Changes:**

- Add favicon links in `<head>` (using existing `icon.svg` or create proper favicon files)
- Add Open Graph meta tags for social media link previews
- For gift pages, generate dynamic OG tags with gift preview image/description

## 2. Gift Wrapping Page Cleanup

**Files to modify:**

- [`app/create/page.tsx`](app/create/page.tsx) - Restructure layout and update image upload UI

**Changes:**

- Adjust grid layout to move gift preview more to the left (change column proportions)
- Reduce spacing/padding to fit everything on one page without scrolling
- Update image upload section:
- Change label from "Upload image" to "Add a picture"
- Split the upload box: left side shows "Click to upload or paste image", right side shows "Click to take a picture with webcam or phone"
- Reorganize camera button placement

## 3. More Default Colors

**Files to modify:**

- [`components/ColorPicker.tsx`](components/ColorPicker.tsx) - Expand CLASSIC_COLORS array

**Changes:**

- Add more color options to CLASSIC_COLORS array (e.g., Pink, Orange, Teal, Brown, Silver, etc.)
- Apply to both wrapping and ribbon color pickers

## 4. Add Bow to Gift Box

**Files to modify:**

- [`components/GiftBox.tsx`](components/GiftBox.tsx) - Add bow SVG element

**Changes:**

- Add a simple SVG bow shape positioned on top of the gift box. It should be two loops kind of teardrop shapes and then two lines sticking out
- Use ribbonColor for the bow color
- Ensure bow scales proportionally with gift box size

## 5. Link Box and Embedding

**Files to modify:**

- [`lib/types.ts`](lib/types.ts) - Add `link` field to Gift and CreateGiftRequest interfaces
- [`app/create/page.tsx`](app/create/page.tsx) - Add link input field (already has `link` state, need to wire it up)
- [`app/api/gifts/route.ts`](app/api/gifts/route.ts) - Save link field when creating gift
- [`components/GiftDisplayClient.tsx`](components/GiftDisplayClient.tsx) - Detect and embed links when displaying gift

**Changes:**

- Add `link?: string` to Gift and CreateGiftRequest types
- Add link input field to create page form
- Save link when creating gift
- When displaying gift, check if link exists and try to embed:
- Use oEmbed API for supported platforms (Twitter, YouTube, Instagram, etc.)
- Fallback to iframe or link preview for other URLs
- Display embedded content alongside or instead of regular content if link is present

### To-dos

- [ ] Favicon and Open Graph Meta Tags
- [ ] Gift Wrapping Page Cleanup
- [ ] More Default Colors for gift boxes
- [ ] Add Bow to Gift Box
- [ ] Link Box and Embedding