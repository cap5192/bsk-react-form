# React Lesson Management Form with Supabase

A comprehensive React application for creating and managing educational lessons with Supabase integration.

## Features

- **Complete Lesson Creation Form** with all fields from your Supabase schema
- **Multi-section Layout**: Basic Info, Learning Content, Assessment, and File Attachments
- **Curriculum Group Integration**: Dropdown populated from your curriculum_groups table
- **JSONB Field Support**: Learning objectives, materials, and teaching activities (one per line)
- **File Upload**: Multiple file attachments stored in Supabase Storage
- **Recent Lessons Display**: View the 5 most recently created lessons
- **Responsive Design**: Beautiful gradient background with mobile-friendly layout
- **Form Validation**: Required field checking and error handling
- **Status Messages**: Real-time feedback on form submission

## Prerequisites

Your Supabase database should already have the following tables set up:
- `lessons` - Main table for lesson data
- `curriculum_groups` - For curriculum group selection
- `lesson_files` - For file attachments
- `users` - For user management

**Additional Setup Required:**

1. **Create a Storage Bucket for Files**
   - Go to your Supabase dashboard
   - Navigate to Storage section
   - Create a new bucket named `lesson-files`
   - Configure appropriate access policies (public or authenticated users only)

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd bsk-react-form
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and add your Supabase credentials:
     ```
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to the URL shown in the terminal (usually http://localhost:5173)

## Usage

1. Click on "Choose a file..." to select a file from your computer
2. Click "Upload File" to upload it to Supabase
3. View the upload status and recently uploaded files below the form

## Project Structure

```
bsk-react-form/
├── src/
│   ├── App.jsx              # Main App component
│   ├── App.css              # Comprehensive styling for lesson form
│   ├── LessonForm.jsx       # Main lesson creation form
│   ├── UploadForm.jsx       # Legacy upload form (kept for reference)
│   ├── supabaseClient.js    # Supabase configuration
│   └── main.jsx             # React entry point
├── index.html               # HTML template
├── package.json             # Dependencies
└── vite.config.js          # Vite configuration
```

## Form Fields

The lesson form includes all fields from your Supabase schema:

### Basic Information
- **Title** (required) - Lesson title
- **Curriculum Group** - Dropdown from curriculum_groups table
- **Subject** - Subject area
- **Level** - Difficulty level
- **Target Audience** - Intended audience

### Learning Content
- **Learning Objectives** - JSONB field (one objective per line)
- **Materials** - JSONB field (one material per line)
- **Teaching Activities** - JSONB field (one activity per line)

### Assessment & Application
- **Application** - How students apply what they've learned
- **Assessment** - How learning will be assessed
- **References** - Citations and resources

### Attachments
- **Files** - Multiple file upload support

## Configuration

The Supabase credentials are configured via environment variables in the `.env` file:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous/public key

These values are loaded in [src/supabaseClient.js](src/supabaseClient.js) using Vite's environment variable system.

**Security Note:** Never commit your `.env` file to version control. The `.gitignore` file is configured to exclude it.

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Technologies Used

- React 18
- Vite
- Supabase (Storage & Database)
- CSS3 with modern gradients and animations
