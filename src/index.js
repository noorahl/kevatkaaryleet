import express from "express";
import restaurantRouter from "./restaurant/restaurant-routes.js";
import authRouter from "./auth/user/user-auth-routes.js";
import authAdminRouter from "./auth/admin/admin-auth-routes.js";
import menuRouter from "./menu/menu-routes.js";
import announcementRouter from "./announcement/announcement-routes.js";
import userRouter from "./user/user-routes.js";
import discountRouter from "./discount/discount-routes.js";
import orderRouter from "./orders/order-routes.js";
import statusRouter from "./status/status-routes.js";

/**
 * Main application router.
 *
 */

const router = express.Router();

/**
 * Restaurant management routes.
 */

router.use("/restaurants", restaurantRouter);

/**
 * User authentication routes.
 */

router.use("/auth", authRouter);

/**
 * Admin authentication routes.
 */

router.use("/admin/auth", authAdminRouter);

/**
 * Menu management routes.
 */

router.use("/menu", menuRouter);

/**
 * Announcement management routes.
 */

router.use("/announcement", announcementRouter);

/**
 * User management routes.
 */

router.use("/user", userRouter);

/**
 * Discount management routes.
 */

router.use("/discounts", discountRouter);

/**
 * Order management routes.
 */

router.use("/orders", orderRouter);

/**
 * Status routes.
 */

router.use("/status", statusRouter);

export default router;
