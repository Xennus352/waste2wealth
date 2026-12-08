if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
if (!process.env.NEXT_PUBLIC_APP_URL) throw new Error('NEXT_PUBLIC_APP_URL is required');
new URL(process.env.NEXT_PUBLIC_APP_URL);
// ECS and other container hosts set HOSTNAME to the task's internal DNS name. Next's
// standalone server binds to HOSTNAME, which leaves loopback (used by platform health
// probes) closed, so pin the listener to all interfaces.
process.env.HOSTNAME = '0.0.0.0';
await import('./server.js');
