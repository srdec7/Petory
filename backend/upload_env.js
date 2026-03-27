const { execSync } = require('child_process');

try {
  console.log("Adding SUPABASE_URL...");
  execSync('npx vercel env add SUPABASE_URL production', { input: 'https://yjubnrongyvkstpttzzc.supabase.co' });
  
  console.log("Adding SUPABASE_SERVICE_ROLE_KEY...");
  execSync('npx vercel env add SUPABASE_SERVICE_ROLE_KEY production', { input: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlqdWJucm9uZ3l2a3N0cHR0enpjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzU5MDkxNiwiZXhwIjoyMDg5MTY2OTE2fQ.2OAf2Yst44yZ9ZOebCjoyvWsFbc5aJgj3UG0CilYF5I' });
  
  console.log("Environment variables added successfully.");
} catch (e) {
  console.error("Error setting env:", e.message);
  if (e.stdout) console.error("STDOUT:", e.stdout.toString());
  if (e.stderr) console.error("STDERR:", e.stderr.toString());
}
