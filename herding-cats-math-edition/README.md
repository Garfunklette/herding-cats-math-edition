# Herding Cats: Math Edition

A browser-based math learning game built with Svelte and Vite.

Herding Cats uses visual learning, interactive math activities, and a whimsical cat-rescue theme to help young learners develop mathematical understanding and confidence.

## Project Goals

- Teach mathematical concepts through interactive visual representations.
- Support adaptive learning and gradual difficulty progression.
- Encourage exploration without timers, streaks, or punitive feedback.
- Provide optional hints and worked examples.
- Make math practice engaging through cat collection, rescue missions, and sanctuary development.

## Technology

- **Framework:** Svelte 5
- **Build tool:** Vite
- **Language:** JavaScript with JSDoc type annotations
- **Type checking:** TypeScript compiler with `checkJs`
- **Formatting:** Prettier
- **Development environment:** VS Code

This project uses Svelte directly with Vite rather than SvelteKit. Routing and application state are managed within the application.

## Getting Started

### Requirements

- Node.js
- npm
- Visual Studio Code (recommended)
- Svelte extension for VS Code

### Installation

Clone the repository and install dependencies:

```bash
npm install
```

### Development

Start the local development server:

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
├── lib/
│   ├── collection/   # Cats, habitats, and inventory
│   ├── game/         # Missions, progression, and rewards
│   ├── math/         # Math logic and problem generation
│   ├── storage/      # Save management
│   └── components/   # Reusable UI components
│
├── routes/           # Application screens
└── game-state.js     # Shared game state
```

_The structure above describes the intended organization; update it as the project evolves._

## Development Standards

- Use JavaScript rather than TypeScript unless there is a specific reason to change.
- Use JSDoc annotations to document function parameters, return values, and complex object structures.
- Maintain compatibility with Svelte 5.
- Keep mathematical logic separate from UI components.
- Write automated tests for mathematical functionality.
- Prefer reusable functions and components over duplicated logic.
- Preserve accessibility and keyboard interaction.

See `AGENTS.md` for detailed coding conventions and instructions for AI coding assistants.

## Current Development Focus

The application is being developed incrementally.

Current and planned learning activities include:

- Two-digit subtraction with regrouping.
- Visual tens-and-ones manipulation.
- Addition.
- Multiplication.
- Understanding when to add versus subtract.

Game progression includes missions, rewards, cat rescues, and a growing sanctuary.

## License

Project licensing to be determined.
