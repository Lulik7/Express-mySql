import {launchServer} from "./server.js";

launchServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});