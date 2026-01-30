# Deadline AI 🎤⏰

A dead-simple voice-powered deadline tracker. Speak your deadlines, see them listed, done.

## Features

- **Voice Input**: Press the button and speak naturally (e.g., "English essay due Saturday at 11:59 PM")
- **Smart Date Parsing**: Understands natural language like "tomorrow at 5pm", "next Friday", "in 3 days"
- **Persistent Storage**: Your deadlines are saved locally - they'll be there when you come back
- **Time Remaining**: See how much time is left at a glance
- **Mobile First**: Designed to work great on your phone

## Quick Start

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Build for production
npm run build
```

## Deploy to Vercel (Free)

### Option 1: One-Click Deploy
1. Push this code to a GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repo
5. Click "Deploy" (Vercel auto-detects Vite)

### Option 2: Vercel CLI
```bash
npm install -g vercel
vercel
```

## Voice Commands Examples

The app understands natural language:

- "Math homework due Friday at 5pm"
- "Project presentation tomorrow at 3pm"
- "Essay due Saturday at 11:59 PM"
- "Call mom tonight"
- "Submit application in 3 days"
- "Meeting next week"
- "Lab report 2/15 at noon"

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Web Speech API
- LocalStorage

## Browser Support

Voice input works best in:
- Chrome (desktop & mobile)
- Safari (desktop & iOS)
- Edge

Firefox has limited support. A text fallback is always available.

## What's Next (v2 Ideas)

- [ ] Canvas/LMS integration
- [ ] Push notifications
- [ ] Calendar export
- [ ] Recurring deadlines
- [ ] Categories/tags

---

Built for students who need to track deadlines without friction.
