import express from "express";
import restaurantRouter from "./restaurant/restaurant-routes.js";
import authRouter from "./auth/user/user-auth-routes.js";
import authAdminRouter from "./auth/admin/admin-auth-routes.js";
import menuRouter from "./menu/menu-routes.js";
import announcementRouter from "./announcement/announcement-routes.js";
import userRouter from "./user/user-routes.js";
import discountRouter from "./discount/discount-routes.js";
import orderRouter from "./orders/order-routes.js";

const router = express.Router();

// bind base url for all restaurant routes to restaurantRouter
router.use("/restaurants", restaurantRouter);

router.use("/auth", authRouter);

router.use("/admin/auth", authAdminRouter);

router.use("/menu", menuRouter);

router.use("/announcement", announcementRouter);

router.use("/user", userRouter);

router.use("/discounts", discountRouter);

router.use("/orders", orderRouter);

// TODO: use userRouter for all /users endpoints
//router.use("/users", userRouter);

export default router;
