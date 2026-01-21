import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Security: List of dangerous commands to block
const DANGEROUS_COMMANDS = [
  'rm -rf /',
  'dd if=',
  'mkfs.',
  'format',
  ':(){:|:&};:',  // fork bomb
];

// Security: Check if command contains dangerous patterns
function isDangerous(command: string): boolean {
  const normalized = command.toLowerCase().trim();
  
  // Check against known dangerous commands
  for (const dangerous of DANGEROUS_COMMANDS) {
    if (normalized.includes(dangerous.toLowerCase())) {
      return true;
    }
  }
  
  // Check for attempts to delete important directories
  if (/(rm|del|rmdir).*(-rf|-r|-f).*(\/|\\|C:\\|system32)/i.test(command)) {
    return true;
  }
  
  return false;
}

export async function POST(request: NextRequest) {
  try {
    const { command } = await request.json();
    
    if (!command || typeof command !== 'string') {
      return NextResponse.json(
        { error: 'Invalid command' },
        { status: 400 }
      );
    }
    
    // Security check: Block dangerous commands
    if (isDangerous(command)) {
      return NextResponse.json(
        { 
          error: 'Command blocked for security reasons',
          output: '',
          exitCode: -1
        },
        { status: 403 }
      );
    }
    
    // Execute the command with timeout
    const startTime = Date.now();
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 30000, // 30 second timeout
        maxBuffer: 1024 * 1024, // 1MB buffer
        windowsHide: true, // Hide window on Windows
      });
      
      const executionTime = Date.now() - startTime;
      
      return NextResponse.json({
        success: true,
        output: stdout || stderr,
        error: stderr ? 'Command produced error output' : null,
        exitCode: 0,
        executionTime,
      });
    } catch (execError: any) {
      // Command executed but failed
      const executionTime = Date.now() - startTime;
      
      return NextResponse.json({
        success: false,
        output: execError.stdout || '',
        error: execError.stderr || execError.message,
        exitCode: execError.code || 1,
        executionTime,
      });
    }
  } catch (error: any) {
    console.error('Execution error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to execute command',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
