# Instagram Clone

A modern, full-stack Instagram clone built with React Router, Supabase, and Tailwind CSS.

## Features

- 🚀 Server-side rendering with React Router
- ⚡️ Hot Module Replacement (HMR)
- 🔐 User authentication with Supabase
- 📱 Instagram-like UI with dark theme
- 🖼️ Image upload and profile management
- 💬 Interactive posts with likes and comments
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎨 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account for authentication

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd insta-clone
```

2. Install the dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory and add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

### Features Overview

- **Authentication**: Sign up, login, and logout using Supabase Auth
- **Profile Management**: Complete your profile with username, full name, and avatar
- **Feed**: View Instagram-style posts with stories, likes, and comments
- **Responsive Design**: Mobile-first design that works on all devices

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t insta-clone .

# Run the container
docker run -p 3000:3000 insta-clone
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Tech Stack

- **Frontend**: React 19, TypeScript, React Router 7
- **Styling**: Tailwind CSS 4
- **Authentication**: Supabase Auth
- **Icons**: React Icons
- **Build Tool**: Vite
- **Deployment**: Docker support included

## Project Structure

```
app/
├── context/          # Authentication context
├── lib/             # Utilities and Supabase client
├── routes/          # Page components
│   ├── home.tsx     # Main feed page
│   ├── login.tsx    # Login page
│   ├── signup.tsx   # Signup page
│   └── complete-profile.tsx  # Profile completion
└── welcome/         # Welcome page assets
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ using React Router and Supabase.
