# Security Documentation

## Overview

This application executes system commands and requires careful security considerations. This document outlines the security measures implemented and recommendations for safe usage.

## Implemented Security Features

### 1. Command Confirmation
- **User Confirmation Modal**: Every command requires explicit user approval before execution
- **Command Preview**: Users can review the exact command before confirming
- **Cancel Option**: Users can cancel execution at any time before confirmation

### 2. Dangerous Command Blocking

The application blocks known dangerous commands including:
- `rm -rf /` - Recursive deletion of root directory
- `dd if=` - Disk destruction commands
- `mkfs.` - Filesystem formatting
- `format` - Drive formatting
- `:(){:|:&};:` - Fork bomb attacks

### 3. Pattern Detection

Advanced pattern matching to detect:
- Attempts to delete system directories
- Commands with destructive flags (-rf, -r, -f)
- Operations targeting critical paths (/, C:\, system32)

### 4. Execution Limits

- **Timeout**: 30-second maximum execution time
- **Buffer Size**: 1MB maximum output buffer
- **Hidden Windows**: Commands execute without showing terminal windows (Windows)

### 5. Error Handling

- Graceful error reporting
- Exit code tracking
- Separate stdout and stderr handling
- Network error protection

## Security Recommendations

### For Development Use

1. **Local Environment Only**
   - Run only on your local machine
   - Do not expose to network
   - Use localhost:3000 only

2. **Command Review**
   - Always review commands before confirmation
   - Test with safe commands first
   - Understand command implications

3. **System Backup**
   - Maintain regular system backups
   - Use version control for important files

### For Production Deployment (NOT RECOMMENDED)

If you must deploy to production (strongly discouraged), implement:

#### 1. Authentication & Authorization
\`\`\`typescript
// Add authentication middleware
import { getServerSession } from "next-auth/next";

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // ... rest of the code
}
\`\`\`

#### 2. Role-Based Access Control
- Implement user roles (admin, user, viewer)
- Restrict command execution to specific roles
- Log all command attempts

#### 3. Command Whitelisting
\`\`\`typescript
// Instead of blacklisting, use whitelisting
const ALLOWED_COMMANDS = [
  'ls', 'dir', 'echo', 'date', 'whoami', 'pwd', 'cd'
];

function isAllowed(command: string): boolean {
  const baseCommand = command.split(' ')[0];
  return ALLOWED_COMMANDS.includes(baseCommand);
}
\`\`\`

#### 4. Audit Logging
\`\`\`typescript
// Log all commands to a secure database
await logCommand({
  user: session.user.email,
  command,
  timestamp: new Date(),
  ip: request.ip,
  result: success ? 'success' : 'failure'
});
\`\`\`

#### 5. Rate Limiting
\`\`\`typescript
// Limit commands per user per time period
import { Ratelimit } from "@upstash/ratelimit";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 m"),
});

const { success } = await ratelimit.limit(userEmail);
if (!success) {
  return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
}
\`\`\`

#### 6. Sandboxing
- Use Docker containers for command execution
- Implement chroot jails
- Use restricted user accounts with limited permissions
- Consider using vm2 or isolated-vm packages

#### 7. Network Security
- HTTPS only (no HTTP)
- IP allowlisting
- VPN requirement
- Firewall rules

#### 8. Input Validation
\`\`\`typescript
// Enhanced validation
function validateCommand(command: string): boolean {
  // Check length
  if (command.length > 1000) return false;
  
  // Check for command injection attempts
  if (/[;&|`$()]/.test(command)) return false;
  
  // Check for path traversal
  if (/\.\.\//.test(command)) return false;
  
  return true;
}
\`\`\`

## Known Limitations

1. **Cannot Block Everything**: It's impossible to anticipate all dangerous commands
2. **Context-Dependent Danger**: Some commands are safe in one context but dangerous in another
3. **Command Chaining**: Complex command chains may bypass simple pattern matching
4. **Platform Differences**: Security risks vary between Windows, Linux, and macOS

## Threat Model

### Threats Mitigated
- ✅ Accidental destructive commands
- ✅ Common known dangerous patterns
- ✅ Fork bombs and resource exhaustion
- ✅ Unauthorized execution without confirmation

### Threats NOT Fully Mitigated
- ⚠️ Sophisticated command injection
- ⚠️ Context-specific dangerous commands
- ⚠️ Commands that appear safe but have dangerous side effects
- ⚠️ Multi-user scenarios without authentication

## Best Practices

### DO:
- ✅ Use in controlled, isolated environments
- ✅ Review all commands before execution
- ✅ Keep the application updated
- ✅ Monitor command execution logs
- ✅ Maintain system backups

### DON'T:
- ❌ Deploy to public-facing servers without proper security
- ❌ Run with elevated privileges (root/administrator)
- ❌ Allow untrusted users access
- ❌ Execute commands from untrusted sources
- ❌ Disable security features

## Incident Response

If a dangerous command is executed:

1. **Immediate**: Cancel/interrupt if still running
2. **Assess**: Check system for damage
3. **Restore**: Use backups if necessary
4. **Update**: Add the pattern to blocked commands
5. **Document**: Log the incident for future reference

## Security Updates

Regularly review and update:
- Dangerous command patterns
- Security middleware
- Dependencies (npm audit)
- Next.js framework version

## Reporting Security Issues

If you discover a security vulnerability:
1. Do not publicly disclose
2. Document the issue thoroughly
3. Test reproduction steps
4. Report to the development team

## Compliance

Consider compliance requirements if used in regulated environments:
- GDPR (data protection)
- SOC 2 (security controls)
- ISO 27001 (information security)
- PCI DSS (if handling payment systems)

## Disclaimer

This application is provided for educational and development purposes. The developers assume no liability for damages caused by misuse. Users are solely responsible for ensuring safe and appropriate use of this tool.

**Use at your own risk. Always follow security best practices.**
