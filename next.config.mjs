// Lets phones on your network load the dev server when APP_URL is your computer's IP address.
const appHost = process.env.APP_URL ? new URL(process.env.APP_URL).hostname : "localhost";
export default { poweredByHeader: false, allowedDevOrigins: [appHost] };
