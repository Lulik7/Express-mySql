import express from 'express'
import {PORT} from "./configurations/appConfig.js";
import {errorHandler} from "./errorHandler/errorHandler.js";
import {bookRouter} from "./routers/bookRouter.js";
import { sequelize } from './configurations/sequelizeConfig.js';

export const launchServer = async () => {
    const app = express();
    
    //==================Sequelize Database Connection=================
    try {
        await sequelize.authenticate();
        console.log('Sequelize connected to MySQL successfully');
        
        // Sync all models with database
        await sequelize.sync({ force: false }); // Set force: true only in development to drop tables
        console.log('Database synchronized');
    } catch (error) {
        console.error('Sequelize connection failed:', error);
        process.exit(1);
    }

    //==================Middleware=================
    app.use(express.json())

    //===================Router====================
    app.use('/api/books', bookRouter);

    app.use((req, res) => {
        console.log(`404: ${req.method} ${req.url}`);
        res.status(404).send("Page not found")
    })

    //==================ErrorHandler===============
    app.use(errorHandler);

    app.listen(PORT, () => {
        console.log(`Server runs at http://localhost:${PORT}`);
    })
}
