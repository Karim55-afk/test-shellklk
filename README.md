# Next Shell - Secure Command Execution Interface

A modern, secure Next.js application that provides an intuitive interface for executing operating system commands with built-in safety features.

## Features

### 🎨 Beautiful UI
- Modern gradient design with glassmorphism effects
- Responsive layout that works on all devices
- Smooth animations and transitions
- Command history with timestamps and execution times

### 🔒 Security Features
- **Command Confirmation**: Every command requires user confirmation before execution
- **Dangerous Command Blocking**: Automatically blocks known dangerous commands (rm -rf /, format, fork bombs, etc.)
- **Timeout Protection**: Commands are limited to 30 seconds execution time
- **Buffer Limits**: Output is limited to 1MB to prevent memory issues
- **Pattern Detection**: Identifies potentially destructive commands

### ⚡ Functionality
- Execute any system command
- Real-time output display
- Error handling and reporting
- Command history tracking
- Execution time measurement
- Clear history option

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open your browser and navigate to:
\`\`\`
http://localhost:3000
\`\`\`

### Production Build

\`\`\`bash
npm run build
npm start
\`\`\`

## Usage

1. **Enter Command**: Type any operating system command in the input field
2. **Execute**: Click the "Execute" button
3. **Confirm**: Review the command in the confirmation modal
4. **View Results**: See the output, errors, and execution time in the output area
5. **History**: All commands are saved in the session history

### Example Commands

Safe commands to try:
- `echo "Hello World"`
- `date`
- `node --version`
- `npm --version`
- `ls` (Unix/Mac) or `dir` (Windows)
- `whoami`
- `pwd` (Unix/Mac) or `cd` (Windows)

## Security Considerations

### Built-in Protections
- Blocks known dangerous commands
- 30-second timeout per command
- Pattern matching for destructive operations
- Confirmation required for all commands

### Important Warnings
⚠️ **Use with Caution**: This application executes real system commands. Always review commands before confirming.

⚠️ **Production Use**: This is designed for controlled environments. Do not deploy to public-facing servers without additional authentication and authorization layers.

⚠️ **Command Validation**: While we block many dangerous commands, it's impossible to catch everything. Always verify commands before execution.

### Recommended Additional Security (for production)
- Implement user authentication
- Add role-based access control
- Log all command executions
- Implement rate limiting
- Use command whitelisting instead of blacklisting
- Run commands in a sandboxed environment
- Add IP allowlisting

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Runtime**: Node.js

## Project Structure

\`\`\`
next-shell/
├── app/
│   ├── api/
│   │   └── execute/
│   │       └── route.ts       # API endpoint for command execution
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main UI component
├── public/                    # Static assets
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript configuration
├── tailwind.config.ts         # Tailwind CSS configuration
└── next.config.ts             # Next.js configuration
\`\`\`

## API Endpoint

### POST `/api/execute`

Execute a shell command.

**Request Body:**
\`\`\`json
{
  "command": "echo Hello"
}
\`\`\`

**Response (Success):**
\`\`\`json
{
  "success": true,
  "output": "Hello\n",
  "error": null,
  "exitCode": 0,
  "executionTime": 45
}
\`\`\`

**Response (Failure):**
\`\`\`json
{
  "success": false,
  "output": "",
  "error": "command not found",
  "exitCode": 1,
  "executionTime": 23
}
\`\`\`

**Response (Blocked):**
\`\`\`json
{
  "error": "Command blocked for security reasons",
  "output": "",
  "exitCode": -1
}
\`\`\`

## Development

### Running in Development Mode
\`\`\`bash
npm run dev
\`\`\`

### Type Checking
\`\`\`bash
npx tsc --noEmit
\`\`\`

### Linting
\`\`\`bash
npm run lint
\`\`\`

## License

This project is provided as-is for educational and development purposes.

## Disclaimer

This tool executes real system commands and can potentially cause harm if misused. The developers are not responsible for any damage caused by the use of this application. Use at your own risk and always follow best security practices.
# test-shell
