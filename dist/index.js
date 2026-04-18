import "dotenv/config";
import express from "express";
import cors from "cors";
import connectMongo from "./config/mongo.js";
import sequelize from "./config/postgres.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import tagRoutes from "./routes/tagRoutes.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/tags", tagRoutes);
app.use(errorMiddleware);
const start = async () => {
    try {
        await Promise.all([connectMongo(), sequelize.authenticate()]);
        await sequelize.sync({ force: true });
        console.log("postgres connected and synced ");
        const port = process.env.PORT || 5000;
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    }
    catch (error) {
        console.log("Error starting server:", error);
        process.exit(1);
    }
};
start();
//# sourceMappingURL=index.js.map