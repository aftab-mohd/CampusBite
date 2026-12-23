require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const Razorpay = require('razorpay');

const pool = require('./config/db');
const connectMongoDB = require('./config/mongodb');

const aiRoutes = require('./routes/aiRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const authRoutes = require('./routes/authRoutes');

const sanitizeInput = require('./middleware/sanitizeInput');

const {
    authenticateToken,
    authorizeRole
} = require('./middleware/authMiddleware');

const { rateLimit } = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// RAZORPAY CONFIGURATION
// ==========================================

console.log('Razorpay credentials loaded:', {
    keyIdPresent: Boolean(process.env.RAZORPAY_KEY_ID),
    keySecretPresent: Boolean(process.env.RAZORPAY_KEY_SECRET)
});

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ==========================================
// MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json({ limit: '1mb' }));


// Input sanitization middleware
app.use(sanitizeInput);

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        message: 'Too many authentication attempts. Please try again after 15 minutes.'
    }
});

// ==========================================
// REGISTER ROUTES
// ==========================================

app.use('/api/conversations', conversationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/auth', authLimiter, authRoutes);

// ==========================================
// JWT AUTHENTICATION TEST
// ==========================================

app.get(
    '/api/auth/test',
    authenticateToken,
    (req, res) => {
        res.json({
            message: 'JWT authentication successful',
            user: req.user
        });
    }
);

// ==========================================
// STAFF-ONLY TEST ROUTE
// ==========================================

app.get(
    '/api/auth/staff-test',
    authenticateToken,
    authorizeRole('STAFF'),
    (req, res) => {
        res.json({
            message: 'Staff authorization successful'
        });
    }
);

// ==========================================
// HOME ROUTE
// ==========================================

app.get('/', (req, res) => {
    res.send('Welcome to the CampusBite API!');
});

// ==========================================
// GET ALL MENU ITEMS
// ==========================================

app.get('/api/menu', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                category,
                food_type,
                item_name,
                description,
                price_paise / 100.0 AS price,
                image,
                preparation_time,
                availability_status
            FROM menu_items
            ORDER BY id
        `);

        res.json(result.rows);

    } catch (error) {
        console.error('Menu fetch error:', error.message);

        res.status(500).json({
            error: 'Unable to fetch menu'
        });
    }
});

// ==========================================
// GET ONE MENU ITEM
// ==========================================

app.get('/api/menu/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid menu item ID'
            });
        }

        const result = await pool.query(`
            SELECT
                id,
                category,
                food_type,
                item_name,
                description,
                price_paise / 100.0 AS price,
                image,
                preparation_time,
                availability_status
            FROM menu_items
            WHERE id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Menu item not found'
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error('Single menu item error:', error.message);

        res.status(500).json({
            error: 'Unable to fetch menu item'
        });
    }
});

// ==========================================
// GET ALL ORDERS
// ==========================================

app.get('/api/orders', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                o.id,
                o.order_number,
                o.user_id,
                o.slot_id,
                o.source,
                o.status,
                o.total_amount_paise,
                o.pickup_deadline,
                o.created_at,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'menu_item_id', oi.menu_item_id,
                            'item_name', oi.item_name_snapshot,
                            'quantity', oi.quantity,
                            'unit_price_paise', oi.unit_price_paise,
                            'preparation_time', oi.prep_minutes_snapshot
                        )
                    ) FILTER (WHERE oi.id IS NOT NULL),
                    '[]'
                ) AS items
            FROM orders o
            LEFT JOIN order_items oi
                ON o.id = oi.order_id
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `);

        res.json(result.rows);

    } catch (error) {
        console.error('Orders fetch error:', error.message);

        res.status(500).json({
            error: 'Unable to fetch orders'
        });
    }
});

// ==========================================
// GET ONE ORDER
// ==========================================

app.get('/api/orders/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid order ID'
            });
        }

        const result = await pool.query(
            `SELECT
                o.id,
                o.order_number,
                o.user_id,
                o.slot_id,
                o.source,
                o.status,
                o.total_amount_paise,
                o.pickup_deadline,
                o.created_at,
                s.start_at AS pickup_start,
                s.end_at AS pickup_end
             FROM orders o
             LEFT JOIN pickup_slots s
                ON o.slot_id = s.id
             WHERE o.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        const order = result.rows[0];

        const itemsResult = await pool.query(
            `SELECT
                menu_item_id,
                item_name_snapshot AS item_name,
                quantity,
                unit_price_paise,
                prep_minutes_snapshot AS preparation_time
             FROM order_items
             WHERE order_id = $1`,
            [id]
        );

        order.items = itemsResult.rows;

        res.json(order);

    } catch (error) {
        console.error('Order details error:', error.message);

        res.status(500).json({
            error: 'Unable to fetch order details'
        });
    }
});

// ==========================================
// CREATE ORDER WITH PICKUP SLOT CAPACITY CHECK
// ==========================================

app.post('/api/orders', authenticateToken, async (req, res) => {
    const { items, slot_id } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            error: 'Please provide at least one order item.'
        });
    }

    if (
        !Number.isInteger(Number(slot_id)) ||
        Number(slot_id) <= 0
    ) {
        return res.status(400).json({
            error: 'Please provide a valid pickup slot ID.'
        });
    }

    for (const item of items) {
        if (
            !item ||
            !Number.isInteger(Number(item.id)) ||
            Number(item.id) <= 0 ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return res.status(400).json({
                error: 'Invalid menu item ID or quantity.'
            });
        }
    }

    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        await client.query('BEGIN');
        transactionStarted = true;

        const slotResult = await client.query(
            `SELECT *
             FROM pickup_slots
             WHERE id = $1
             FOR UPDATE`,
            [Number(slot_id)]
        );

        if (slotResult.rows.length === 0) {
            const error = new Error('Pickup slot not found.');
            error.statusCode = 404;
            throw error;
        }

        const pickupSlot = slotResult.rows[0];

        if (!pickupSlot.is_open) {
            const error = new Error('This pickup slot is closed.');
            error.statusCode = 400;
            throw error;
        }

        if (new Date(pickupSlot.start_at) <= new Date()) {
            const error = new Error(
                'This pickup slot has already started.'
            );
            error.statusCode = 400;
            throw error;
        }

        const bookingResult = await client.query(
            `SELECT COUNT(*)::int AS booked_orders
             FROM orders
             WHERE slot_id = $1
               AND status != 'CANCELLED'`,
            [Number(slot_id)]
        );

        const bookedOrders = bookingResult.rows[0].booked_orders;

        if (bookedOrders >= pickupSlot.max_orders) {
            const error = new Error(
                'Sorry, this pickup slot is full.'
            );
            error.statusCode = 409;
            throw error;
        }

        const itemIds = [
            ...new Set(items.map(item => Number(item.id)))
        ];

        const menuResult = await client.query(
            `SELECT
                id,
                item_name,
                price_paise,
                preparation_time,
                availability_status
             FROM menu_items
             WHERE id = ANY($1::int[])
             FOR SHARE`,
            [itemIds]
        );

        const menuMap = new Map(
            menuResult.rows.map(item => [item.id, item])
        );

        let totalAmountPaise = 0;
        const orderItems = [];

        for (const cartItem of items) {
            const menuItem = menuMap.get(Number(cartItem.id));

            if (!menuItem) {
                const error = new Error(
                    `Menu item ${cartItem.id} was not found.`
                );
                error.statusCode = 404;
                throw error;
            }

            if (menuItem.availability_status !== 'AVAILABLE') {
                const error = new Error(
                    `${menuItem.item_name} is currently unavailable.`
                );
                error.statusCode = 409;
                throw error;
            }

            const quantity = cartItem.quantity;
            const unitPrice = Number(menuItem.price_paise);

            totalAmountPaise += unitPrice * quantity;

            orderItems.push({
                menuItemId: menuItem.id,
                itemName: menuItem.item_name,
                quantity,
                unitPricePaise: unitPrice,
                preparationTime: menuItem.preparation_time
            });
        }

        const orderNumber =
            'CB-' +
            Date.now() +
            '-' +
            crypto.randomBytes(3).toString('hex').toUpperCase();

        const orderResult = await client.query(
            `INSERT INTO orders (
                order_number,
                mongo_user_id,
                slot_id,
                source,
                status,
                total_amount_paise
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                orderNumber,
                req.user.userId,
                Number(slot_id),
                'PREORDER',
                'PENDING_PAYMENT',
                totalAmountPaise
            ]
        );

        const newOrder = orderResult.rows[0];

        await client.query(
            `INSERT INTO order_events (
                order_id,
                old_status,
                new_status
            )
            VALUES ($1, $2, $3)`,
            [newOrder.id, null, newOrder.status]
        );

        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items (
                    order_id,
                    menu_item_id,
                    item_name_snapshot,
                    quantity,
                    unit_price_paise,
                    prep_minutes_snapshot
                )
                VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                    newOrder.id,
                    item.menuItemId,
                    item.itemName,
                    item.quantity,
                    item.unitPricePaise,
                    item.preparationTime
                ]
            );
        }

        await client.query(
            `INSERT INTO payments (
                order_id,
                amount_paise,
                status
            )
            VALUES ($1, $2, $3)`,
            [
                newOrder.id,
                totalAmountPaise,
                'PENDING'
            ]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        res.status(201).json({
            message: 'Order created successfully. Payment is pending.',
            order: {
                id: newOrder.id,
                order_number: newOrder.order_number,
                mongo_user_id: newOrder.mongo_user_id,
                slot_id: newOrder.slot_id,
                source: newOrder.source,
                status: newOrder.status,
                total_amount_paise: newOrder.total_amount_paise,
                total_amount_rupees: totalAmountPaise / 100,
                items: orderItems
            }
        });

    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error(
                    'Order rollback error:',
                    rollbackError.message
                );
            }
        }

        console.error('Order creation error:', error.message);

        const statusCode = error.statusCode || 500;

        res.status(statusCode).json({
            error: error.statusCode
                ? error.message
                : 'Unable to create order due to a server error.'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

// ==========================================
// UPDATE ORDER STATUS AND SAVE HISTORY
// ==========================================

app.patch('/api/orders/:id/status', async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Invalid order ID'
        });
    }

    const allowedTransitions = {
        PENDING_PAYMENT: ['PLACED'],
        PLACED: ['ACCEPTED'],
        ACCEPTED: ['PREPARING'],
        PREPARING: ['READY'],
        READY: ['COLLECTED']
    };

    if (
        typeof status !== 'string' ||
        !Object.values(allowedTransitions).flat().includes(status)
    ) {
        return res.status(400).json({
            error: 'Invalid order status'
        });
    }

    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        await client.query('BEGIN');
        transactionStarted = true;

        const orderResult = await client.query(
            `SELECT *
             FROM orders
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        if (orderResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(404).json({
                error: 'Order not found'
            });
        }

        const order = orderResult.rows[0];

        if (!allowedTransitions[order.status]?.includes(status)) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(400).json({
                error: `Cannot change status from ${order.status} to ${status}`
            });
        }

        if (status === 'PLACED') {
            const paymentResult = await client.query(
                `SELECT status
                 FROM payments
                 WHERE order_id = $1
                 ORDER BY id DESC
                 LIMIT 1`,
                [id]
            );

            if (
                paymentResult.rows.length === 0 ||
                paymentResult.rows[0].status !== 'SUCCESS'
            ) {
                await client.query('ROLLBACK');
                transactionStarted = false;

                return res.status(400).json({
                    error: 'Payment must be successful before placing the order.'
                });
            }
        }

        const updatedResult = await client.query(
            `UPDATE orders
             SET status = $1
             WHERE id = $2
             RETURNING id, order_number, status`,
            [status, id]
        );

        await client.query(
            `INSERT INTO order_events (
                order_id,
                old_status,
                new_status
            )
            VALUES ($1, $2, $3)`,
            [id, order.status, status]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        res.json({
            message: 'Order status updated successfully',
            order: updatedResult.rows[0]
        });

    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error(
                    'Status rollback error:',
                    rollbackError.message
                );
            }
        }

        console.error('Order status update error:', error.message);

        res.status(500).json({
            error: 'Unable to update order status due to a server error.'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

// ==========================================
// GET AVAILABLE PICKUP SLOTS
// ==========================================

app.get('/api/pickup-slots', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                ps.id,
                ps.start_at,
                ps.end_at,
                ps.max_orders,
                COUNT(o.id)::int AS booked_orders,
                (ps.max_orders - COUNT(o.id))::int AS remaining_orders
            FROM pickup_slots ps
            LEFT JOIN orders o
                ON o.slot_id = ps.id
                AND o.status != 'CANCELLED'
            WHERE ps.is_open = true
              AND ps.start_at > NOW()
            GROUP BY ps.id
            HAVING COUNT(o.id) < ps.max_orders
            ORDER BY ps.start_at ASC
        `);

        res.json({
            success: true,
            total_slots: result.rows.length,
            slots: result.rows
        });

    } catch (error) {
        console.error('Pickup slots error:', error.message);

        res.status(500).json({
            error: 'Failed to fetch pickup slots'
        });
    }
});

// ==========================================
// CREATE A NEW PICKUP SLOT
// ==========================================

app.post('/api/pickup-slots', async (req, res) => {
    try {
        const { start_at, end_at, max_orders } = req.body || {};

        if (!start_at || !end_at || max_orders === undefined) {
            return res.status(400).json({
                error: 'Start time, end time and maximum orders are required'
            });
        }

        if (
            !Number.isInteger(Number(max_orders)) ||
            Number(max_orders) <= 0
        ) {
            return res.status(400).json({
                error: 'Maximum orders must be a positive whole number'
            });
        }

        const startDate = new Date(start_at);
        const endDate = new Date(end_at);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate <= new Date() ||
            endDate <= startDate
        ) {
            return res.status(400).json({
                error: 'Please provide valid future dates. End time must be after start time.'
            });
        }

        const result = await pool.query(
            `INSERT INTO pickup_slots (
                start_at,
                end_at,
                max_orders,
                is_open
            )
            VALUES ($1, $2, $3, true)
            RETURNING *`,
            [start_at, end_at, Number(max_orders)]
        );

        res.status(201).json({
            success: true,
            message: 'Pickup slot created successfully',
            slot: result.rows[0]
        });

    } catch (error) {
        console.error('Create pickup slot error:', error.message);

        res.status(500).json({
            error: 'Failed to create pickup slot'
        });
    }
});

// ==========================================
// UPDATE FOOD ITEM AVAILABILITY
// ==========================================

app.patch('/api/menu/:id/availability', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { availability_status } = req.body || {};

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid menu item ID'
            });
        }

        if (!['AVAILABLE', 'UNAVAILABLE'].includes(availability_status)) {
            return res.status(400).json({
                error: 'Status must be AVAILABLE or UNAVAILABLE'
            });
        }

        const result = await pool.query(
            `UPDATE menu_items
             SET availability_status = $1
             WHERE id = $2
             RETURNING id, item_name, availability_status`,
            [availability_status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Menu item not found'
            });
        }

        res.json({
            message: 'Food availability updated successfully',
            item: result.rows[0]
        });

    } catch (error) {
        console.error('Availability update error:', error.message);

        res.status(500).json({
            error: 'Unable to update food availability'
        });
    }
});

// ==========================================
// CREATE RAZORPAY PAYMENT ORDER
// ==========================================

app.post('/api/payments/create-order', async (req, res) => {
    try {
        console.log('Razorpay payment order request received');

        if (
            !process.env.RAZORPAY_KEY_ID ||
            !process.env.RAZORPAY_KEY_SECRET
        ) {
            console.error('Razorpay credentials are missing.');

            return res.status(500).json({
                error: 'Razorpay credentials are not configured on the server.'
            });
        }

        const { order_id } = req.body || {};

        if (
            !Number.isInteger(Number(order_id)) ||
            Number(order_id) <= 0
        ) {
            return res.status(400).json({
                error: 'Valid order ID is required'
            });
        }

        const orderResult = await pool.query(
            `SELECT *
             FROM orders
             WHERE id = $1`,
            [Number(order_id)]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        const order = orderResult.rows[0];

        if (order.status !== 'PENDING_PAYMENT') {
            return res.status(400).json({
                error: 'Order is not awaiting payment'
            });
        }

        const paymentCheck = await pool.query(
            `SELECT id, amount_paise, status
             FROM payments
             WHERE order_id = $1
             ORDER BY id DESC
             LIMIT 1`,
            [order.id]
        );

        if (paymentCheck.rows.length === 0) {
            return res.status(404).json({
                error: 'Payment record not found for this order'
            });
        }

        const payment = paymentCheck.rows[0];

        if (
            Number(payment.amount_paise) !==
            Number(order.total_amount_paise)
        ) {
            return res.status(400).json({
                error: 'Payment amount does not match the order amount'
            });
        }

        if (payment.status === 'SUCCESS') {
            return res.status(400).json({
                error: 'This order has already been paid'
            });
        }

        console.log('Creating Razorpay order for CampusBite order:', order.id);
        console.log('Payment amount in paise:', Number(order.total_amount_paise));

        const razorpayOrder = await razorpay.orders.create({
            amount: Number(order.total_amount_paise),
            currency: 'INR',
            receipt: order.order_number
        });

        console.log('Razorpay order created successfully:', razorpayOrder.id);

        await pool.query(
            `UPDATE payments
             SET provider_order_id = $1
             WHERE id = $2`,
            [razorpayOrder.id, payment.id]
        );

        res.json({
            message: 'Payment order created successfully',
            key_id: process.env.RAZORPAY_KEY_ID,
            razorpay_order_id: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            campusbite_order_id: order.id
        });

    } catch (error) {
        console.error('========== RAZORPAY ERROR ==========');

        console.error('Error object:');
        console.dir(error, { depth: 5 });

        console.error('Error message:', error?.message);
        console.error('Error status:', error?.statusCode);
        console.error('Error description:', error?.error?.description);
        console.error('Error code:', error?.error?.code);
        console.error('Error response:', error?.response?.data);

        console.error('====================================');

        res.status(500).json({
            error: 'Unable to create payment order',
            details:
                error?.error?.description ||
                error?.message ||
                'Unknown Razorpay error'
        });
    }
});

// ==========================================
// VERIFY RAZORPAY PAYMENT
// ==========================================

app.post('/api/payments/verify', async (req, res) => {
    try {
        const {
            campusbite_order_id,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body || {};

        const campusbiteOrderId = Number(campusbite_order_id);

        if (
            !Number.isInteger(campusbiteOrderId) ||
            campusbiteOrderId <= 0 ||
            typeof razorpay_order_id !== 'string' ||
            typeof razorpay_payment_id !== 'string' ||
            typeof razorpay_signature !== 'string' ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                error: 'Payment details are incomplete or invalid'
            });
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        const expectedBuffer = Buffer.from(expectedSignature);
        const receivedBuffer = Buffer.from(razorpay_signature);

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(
                expectedBuffer,
                receivedBuffer
            )
        ) {
            return res.status(400).json({
                error: 'Invalid payment signature'
            });
        }

        const paymentResult = await pool.query(
            `SELECT
                p.id,
                p.order_id,
                p.provider_order_id,
                p.provider_payment_id,
                p.amount_paise,
                p.status,
                o.total_amount_paise
             FROM payments p
             INNER JOIN orders o
                ON p.order_id = o.id
             WHERE p.order_id = $1
               AND p.provider_order_id = $2
             ORDER BY p.id DESC
             LIMIT 1`,
            [
                campusbiteOrderId,
                razorpay_order_id
            ]
        );

        if (paymentResult.rows.length === 0) {
            return res.status(404).json({
                error: 'Matching payment record not found'
            });
        }

        const payment = paymentResult.rows[0];

        if (
            Number(payment.amount_paise) !==
            Number(payment.total_amount_paise)
        ) {
            return res.status(400).json({
                error: 'Payment amount does not match the order'
            });
        }

        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        if (
            razorpayPayment.order_id !== razorpay_order_id ||
            Number(razorpayPayment.amount) !==
                Number(payment.amount_paise) ||
            razorpayPayment.currency !== 'INR' ||
            razorpayPayment.status !== 'captured'
        ) {
            return res.status(400).json({
                error: 'Razorpay payment is not captured or payment details do not match'
            });
        }

        if (
            payment.status === 'SUCCESS' &&
            razorpay_payment_id !== payment.provider_payment_id
        ) {
            return res.status(409).json({
                error: 'This order already has a successful payment'
            });
        }

        const updateResult = await pool.query(
            `UPDATE payments
             SET provider_payment_id = $1,
                 status = 'SUCCESS'
             WHERE id = $2
               AND provider_order_id = $3
             RETURNING id, order_id, status`,
            [
                razorpay_payment_id,
                payment.id,
                razorpay_order_id
            ]
        );

        if (updateResult.rows.length === 0) {
            return res.status(404).json({
                error: 'Unable to update matching payment record'
            });
        }

        res.json({
            message: 'Payment verified successfully',
            payment: updateResult.rows[0]
        });

    } catch (error) {
        console.error('Payment verification error:', error.message);

        res.status(500).json({
            error: 'Unable to verify payment'
        });
    }
});

// ==========================================
// 404 - ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        error: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// ==========================================
// CENTRALIZED ERROR-HANDLING MIDDLEWARE
// ==========================================

app.use((error, req, res, next) => {
    console.error('Server error:', error.message);

    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.statusCode || error.status || 500;

    res.status(statusCode).json({
        error: statusCode >= 500
            ? 'Internal server error'
            : error.message
    });
});

// ==========================================
// START SERVER
// ==========================================

connectMongoDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(
                `CampusBite server running at http://localhost:${PORT}`
            );
        });
    })
    .catch(error => {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    });