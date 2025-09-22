# AI Text Editor

A modern web application for text editing with AI-powered formatting and image generation capabilities.

## Features

- 📁 **Text Folder Management**: Create and organize text files within folders
- 🤖 **AI Text Formatting**: 
  - Convert text to bullet points
  - Emphasize and enhance text
  - Add highlights and bold formatting
  - Powered by OpenAI's GPT-3.5-turbo
- 🎨 **AI Image Generation**: Generate images based on selected text using DALL-E 3
- 📄 **Export Options**: Download your work as PDF or DOCX files
- 💾 **Real-time Editing**: Live text editing with selection-based AI features

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key (get one at [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys))

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Add your OpenAI API key to `.env.local`:
     ```
     OPENAI_API_KEY=your_openai_api_key_here
     ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## How to Use

1. **Create a Folder**: Click the "+" button next to the folder name input to create a new text folder
2. **Add Files**: Expand a folder and use the "Add" button to create new text files
3. **Edit Text**: Select a file to open it in the editor
4. **AI Formatting**: 
   - Select any text in the editor
   - Use the formatting buttons (Bullets, Emphasize, Highlight, Bold) to apply AI formatting
5. **Generate Images**: 
   - Select descriptive text
   - Click "Generate Image" to create and insert an AI-generated image
6. **Export**: Use "Download PDF" or "Download DOCX" to save your formatted text

## Project Structure

```
src/
├── app/
│   ├── api/ai/              # AI API endpoints
│   │   ├── format/          # Text formatting endpoint
│   │   └── generate-image/  # Image generation endpoint
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx            # Main page component
└── components/
    ├── AIToolbar.tsx        # Top toolbar component
    ├── FolderTree.tsx       # Folder and file management
    └── TextEditor.tsx       # Main text editor with AI features
```

## Technologies Used

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **AI Integration**: OpenAI API (GPT-3.5-turbo for text, DALL-E 3 for images)
- **File Export**: jsPDF, docx, file-saver
- **Development**: ESLint, PostCSS, Autoprefixer

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key for AI features | Yes |
| `NEXT_PUBLIC_APP_NAME` | App name (optional) | No |

## API Endpoints

- `POST /api/ai/format` - Format text using AI
- `POST /api/ai/generate-image` - Generate images using DALL-E 3

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please create an issue in the repository.