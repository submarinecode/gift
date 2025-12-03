# Present 🎁

A web application for sending daily gifts of images or text wrapped with love. Create beautiful, customizable gift boxes with personalized messages and share them via unique links.

## Overview

Present is a Next.js application that allows users to:
- Create gifts with custom text messages and/or images
- Customize gift box wrapper and ribbon colors
- Share gifts via unique URLs
- View gifts with an animated unwrapping experience
- Send gifts back to the creator

## Tech Stack

- **Framework**: Next.js 14.2.33 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Storage**: Vercel KV (with in-memory fallback for local development)
- **Deployment**: Designed for Vercel (but can run locally)

## Project Structure

### `/app` - Next.js App Router Pages

#### Pages
- **`app/page.tsx`** - Homepage with "Create a gift" button
- **`app/create/page.tsx`** - Gift creation form with:
  - Text message input (default: "I love you.")
  - Image upload (file picker or paste from clipboard)
  - Wrapper color picker (5 classic colors + custom)
  - Ribbon color picker (5 classic colors + custom)
  - Gift preview
- **`app/gift/[id]/page.tsx`** - Gift display page (server component)
  - Fetches gift from storage
  - Handles "not found" states
  - Renders `GiftDisplayClient` component

#### API Routes
- **`app/api/gifts/route.ts`** - POST endpoint for creating gifts
  - Validates input (content, contentType, colors)
  - Generates UUID for gift ID
  - Stores gift in KV storage
  - Returns gift ID and URL
- **`app/api/gifts/[id]/route.ts`** - Gift operations
  - `GET`: Retrieve gift by ID
  - `POST`: Update gift (actions: 'open', 'thank')

#### Layout & Styles
- **`app/layout.tsx`** - Root layout with metadata and global structure
- **`app/globals.css`** - Global styles, Tailwind directives, custom CSS classes

### `/components` - React Components

- **`GiftDisplayClient.tsx`** - Client component for displaying opened gifts
  - Handles gift opening animation trigger
  - Displays image and/or text content
  - "Send a gift back" button (white, links to `/create`)
  
- **`UnwrapAnimation.tsx`** - Gift box unwrapping animation
  - Shows gift box with customizable wrapper and ribbon colors
  - Peel animation on click
  - Reveals content after animation
  - Uses dynamic ribbon gradient based on `ribbonColor` prop
  
- **`GiftBox.tsx`** - Static gift box preview component
  - Used in create page for live preview
  - Customizable wrapper and ribbon colors
  
- **`ColorPicker.tsx`** - Color picker UI component
  - 5 classic color buttons: Red, Blue, Green, Purple, Gold
  - Custom color button with icon
  - No hex code display

### `/lib` - Shared Utilities

- **`lib/types.ts`** - TypeScript type definitions
  - `Gift` - Gift data structure
  - `CreateGiftRequest` - API request payload
  - `GiftContentType` - 'image' | 'text'
  
- **`lib/kv.ts`** - Storage abstraction layer
  - Uses Vercel KV if environment variables are set
  - Falls back to in-memory Map for local development
  - Implements TTL support (currently expiration feature is commented out)
  - Functions: `kvSet`, `kvGet`, `kvIncr`

## Key Features

### Gift Creation
- **Text Messages**: Default text is "I love you."
- **Image Support**: Upload via file picker or paste from clipboard
- **Dual Content**: Can include both image and text in same gift
- **Color Customization**: Custom wrapper and ribbon colors with 5 classic options
- **Live Preview**: See gift box preview while creating

### Gift Display
- **Animated Unwrapping**: Click "Open Gift!" to trigger peel animation
- **Content Display**: Shows image (if provided) and text (if provided)
- **Reciprocation**: "Send a gift back" button links to create page

### Storage
- **Vercel KV**: Production storage (requires env vars)
- **In-Memory Fallback**: Works locally without KV setup
- **TTL Support**: Infrastructure exists but expiration feature is currently commented out

## Environment Variables

### Setting up Vercel KV for Production

**Important**: This app requires Vercel KV to work in production. The in-memory fallback only works for local development.

#### Steps to set up Vercel KV:

1. **Create a KV Database in Vercel**:
   - Go to your Vercel project dashboard
   - Navigate to the "Storage" tab
   - Click "Create Database" → Select "KV"
   - Give it a name (e.g., "gift-kv")

2. **Add Environment Variables**:
   - In your Vercel project settings, go to "Environment Variables"
   - The following variables should be automatically added when you create the KV database:
     - `KV_REST_API_URL` (automatically set by Vercel)
     - `KV_REST_API_TOKEN` (automatically set by Vercel)
   - If they're not automatically added, you can find them in your KV database settings

3. **Redeploy**:
   - After adding the environment variables, redeploy your application
   - The app will now use Vercel KV for persistent storage

#### Manual Setup (if needed):
```env
KV_REST_API_URL=https://your-kv-instance.vercel-storage.com
KV_REST_API_TOKEN=your-kv-rest-api-token
```

**Note**: `KV_URL` is not required - only `KV_REST_API_URL` and `KV_REST_API_TOKEN` are needed.

## Development

### Setup
```bash
npm install
npm run dev
```

Server runs on `http://localhost:3000`

### Key Development Notes
- Uses in-memory storage by default (no KV required for local dev)
- Gifts are lost on server restart in local development
- Paste-to-upload works anywhere on the create page
- Expiration feature is commented out but infrastructure remains

## Code Flow

### Creating a Gift
1. User fills form on `/create`
2. Form submits to `POST /api/gifts`
3. API validates and creates `Gift` object
4. Gift stored with key `gift:{id}` in KV/memory
5. Returns gift URL: `/gift/{id}`

### Viewing a Gift
1. User visits `/gift/{id}`
2. Server component fetches gift via `kvGet`
3. Checks for existence
4. Renders `GiftDisplayClient` with gift data
5. User clicks "Open Gift!" → triggers unwrap animation
6. Content revealed after animation

### Opening a Gift
1. Client component calls `POST /api/gifts/{id}` with `{ action: 'open' }`
2. API updates `gift.opened = true`
3. State updates to show content

## Styling

- **Tailwind CSS**: Utility-first styling
- **Custom Classes**: `.glass`, `.bokeh`, `.ribbon-stripes` in `globals.css`
- **CSS Variables**: `--present-orange`, `--present-yellow` for brand colors
- **Dynamic Styles**: Ribbon gradient generated from `ribbonColor` prop

