export function validateEnvironmentVariables() {
  const requiredEnvVars = [
    'DB_USER',
    'DB_HOST',
    'DB_NAME',
    'DB_PASSWORD',
    'DB_PORT'
  ];

  console.log('process.env:', process.env);
 
  const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  console.log('missingEnvVars', missingEnvVars);
  
 if (missingEnvVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  }

  // Validate DB_PORT is a number
  const port = parseInt(process.env.DB_PORT || '', 10);
  if (isNaN(port) || port <= 0 || port > 65535) {
    throw new Error('DB_PORT must be a valid port number (1-65535)');
  }
}
