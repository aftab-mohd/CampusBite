require('dotenv').config();

const Razorpay = require('razorpay');
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const pool = require('./config/db');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

const app = express();
const PORT = process.env.PORT || 5000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Welcome to the CampusBite API!');
});

// GET ALL MENU ITEMS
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
        res.status(500).json({ error: 'Unable to fetch menu' });
    }
});

// GET ONE MENU ITEM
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

// GET ALL ORDERS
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
            LEFT JOIN order_items oi ON o.id = oi.order_id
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

// GET ONE ORDER
app.get('/api/orders/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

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
             LEFT JOIN pickup_slots s ON o.slot_id = s.id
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


// CREATE ORDER WITH PICKUP SLOT CAPACITY CHECK
app.post('/api/orders', async (req, res) => {
    const { items, slot_id } = req.body;

    // CHECK ORDER ITEMS
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            error: 'Please provide at least one order item.'
        });
    }

    // CHECK PICKUP SLOT ID
    if (!Number.isInteger(Number(slot_id)) || Number(slot_id) <= 0) {
        return res.status(400).json({
            error: 'Please provide a valid pickup slot ID.'
        });
    }

    // VALIDATE EACH FOOD ITEM
    for (const item of items) {
        if (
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

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // LOCK PICKUP SLOT TO PREVENT OVERBOOKING
        const slotResult = await client.query(
            `SELECT *
             FROM pickup_slots
             WHERE id = $1
             FOR UPDATE`,
            [Number(slot_id)]
        );

        if (slotResult.rows.length === 0) {
            throw new Error('Pickup slot not found.');
        }

        const pickupSlot = slotResult.rows[0];

        if (!pickupSlot.is_open) {
            throw new Error('This pickup slot is closed.');
        }

        if (new Date(pickupSlot.start_at) <= new Date()) {
            throw new Error('This pickup slot has already started.');
        }

        // COUNT CUSTOMER ORDERS, NOT FOOD QUANTITIES
        const bookingResult = await client.query(
            `SELECT COUNT(*)::int AS booked_orders
             FROM orders
             WHERE slot_id = $1
             AND status != 'CANCELLED'`,
            [Number(slot_id)]
        );

        const bookedOrders = bookingResult.rows[0].booked_orders;

        if (bookedOrders >= pickupSlot.max_orders) {
            throw new Error('Sorry, this pickup slot is full.');
        }

        // GET MENU ITEM IDS
        const itemIds = [...new Set(items.map(item => Number(item.id)))];

        // FETCH MENU ITEMS FROM DATABASE
        const menuResult = await client.query(`
            SELECT
                id,
                item_name,
                price_paise,
                preparation_time,
                availability_status
            FROM menu_items
            WHERE id = ANY($1::int[])
            FOR SHARE
        `, [itemIds]);

        const menuMap = new Map(
            menuResult.rows.map(item => [item.id, item])
        );

        let totalAmountPaise = 0;
        const orderItems = [];

        // CHECK FOOD AVAILABILITY AND CALCULATE TOTAL
        for (const cartItem of items) {
            const menuItem = menuMap.get(Number(cartItem.id));

            if (!menuItem) {
                throw new Error(
                    `Menu item ${cartItem.id} was not found.`
                );
            }

            if (menuItem.availability_status !== 'AVAILABLE') {
                throw new Error(
                    `${menuItem.item_name} is currently unavailable.`
                );
            }

            const quantity = cartItem.quantity;
            const unitPrice = menuItem.price_paise;

            totalAmountPaise += unitPrice * quantity;

            orderItems.push({
                menuItemId: menuItem.id,
                itemName: menuItem.item_name,
                quantity,
                unitPricePaise: unitPrice,
                preparationTime: menuItem.preparation_time
            });
        }

        // GENERATE UNIQUE ORDER NUMBER
        const orderNumber =
            'CB-' + Date.now() + '-' +
            crypto.randomBytes(3).toString('hex').toUpperCase();

        // CREATE ORDER WITH PICKUP SLOT ID
        const orderResult = await client.query(`
            INSERT INTO orders (
                order_number,
                slot_id,
                source,
                status,
                total_amount_paise
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            orderNumber,
            Number(slot_id),
            'PREORDER',
            'PENDING_PAYMENT',
            totalAmountPaise
        ]);

        const newOrder = orderResult.rows[0];

        // SAVE INITIAL ORDER STATUS
        await client.query(`
            INSERT INTO order_events (
                order_id,
                old_status,
                new_status
            )
            VALUES ($1, $2, $3)
        `, [newOrder.id, null, newOrder.status]);

        // SAVE ORDER ITEMS
        for (const item of orderItems) {
            await client.query(`
                INSERT INTO order_items (
                    order_id,
                    menu_item_id,
                    item_name_snapshot,
                    quantity,
                    unit_price_paise,
                    prep_minutes_snapshot
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                newOrder.id,
                item.menuItemId,
                item.itemName,
                item.quantity,
                item.unitPricePaise,
                item.preparationTime
            ]);
        }

        // CREATE PENDING PAYMENT
        await client.query(`
            INSERT INTO payments (
                order_id,
                amount_paise,
                status
            )
            VALUES ($1, $2, $3)
        `, [
            newOrder.id,
            totalAmountPaise,
            'PENDING'
        ]);

        // SAVE ALL CHANGES
        await client.query('COMMIT');

        res.status(201).json({
            message: 'Order created successfully. Payment is pending.',
            order: {
                id: newOrder.id,
                order_number: newOrder.order_number,
                slot_id: newOrder.slot_id,
                source: newOrder.source,
                status: newOrder.status,
                total_amount_paise: newOrder.total_amount_paise,
                total_amount_rupees: totalAmountPaise / 100,
                items: orderItems
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Order creation error:', error.message);

        res.status(400).json({
            error: error.message || 'Unable to create order'
        });

    } finally {
        client.release();
    }
});// UPDATE ORDER STATUS AND SAVE HISTORY
app.patch('/api/orders/:id/status', async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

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

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const orderResult = await client.query(
            'SELECT * FROM orders WHERE id = $1 FOR UPDATE',
            [id]
        );

        if (orderResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                error: 'Order not found'
            });
        }

        const order = orderResult.rows[0];

        if (!allowedTransitions[order.status]?.includes(status)) {
            await client.query('ROLLBACK');

            return res.status(400).json({
                error: `Cannot change status from ${order.status} to ${status}`
            });
        }

        // PAYMENT MUST BE SUCCESSFUL BEFORE PLACING ORDER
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

        // SAVE ORDER STATUS HISTORY
        await client.query(`
            INSERT INTO order_events (
                order_id,
                old_status,
                new_status
            )
            VALUES ($1, $2, $3)
        `, [id, order.status, status]);

        await client.query('COMMIT');

        res.json({
            message: 'Order status updated successfully',
            order: updatedResult.rows[0]
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Order status update error:', error.message);

        res.status(500).json({
            error: 'Unable to update order status'
        });

    } finally {
        client.release();
    }
});

// GET AVAILABLE PICKUP SLOTS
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

// CREATE A NEW PICKUP SLOT
app.post('/api/pickup-slots', async (req, res) => {
    try {
        const { start_at, end_at, max_orders } = req.body;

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
            endDate <= startDate
        ) {
            return res.status(400).json({
                error: 'Please provide valid dates. End time must be after start time.'
            });
        }

        const result = await pool.query(
            `INSERT INTO pickup_slots
             (start_at, end_at, max_orders, is_open)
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


// UPDATE FOOD ITEM AVAILABILITY
app.patch('/api/menu/:id/availability', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { availability_status } = req.body;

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
});// CREATE RAZORPAY PAYMENT ORDER
app.post('/api/payments/create-order', async (req, res) => {
    try {
        const { order_id } = req.body;

        if (!order_id || !Number.isInteger(Number(order_id))) {
            return res.status(400).json({
                error: 'Valid order ID is required'
            });
        }

        // Find the CampusBite order
        const orderResult = await pool.query(
            `SELECT * FROM orders WHERE id = $1`,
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

        // Create Razorpay payment order
        const razorpayOrder = await razorpay.orders.create({
            amount: order.total_amount_paise,
            currency: 'INR',
            receipt: order.order_number
        });

        // Save Razorpay order ID in database
        await pool.query(
            `UPDATE payments
             SET provider_order_id = $1
             WHERE order_id = $2`,
            [razorpayOrder.id, order.id]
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
        console.error('RAZORPAY ERROR MESSAGE:', error?.message);
        console.error('RAZORPAY ERROR OBJECT:', error?.error);
        console.error('RAZORPAY RESPONSE:', error?.response?.data);
        console.error('RAZORPAY FULL ERROR:', error);

        res.status(500).json({
            error: 'Unable to create payment order'
        });
    }
});

// VERIFY RAZORPAY PAYMENT
app.post('/api/payments/verify', async (req, res) => {
    try {
        const {
            campusbite_order_id,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // CHECK REQUIRED DETAILS
        if (
            !campusbite_order_id ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                error: 'Payment details are incomplete'
            });
        }

        // GENERATE EXPECTED PAYMENT SIGNATURE
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        // VERIFY SIGNATURE SAFELY
        const expectedBuffer = Buffer.from(expectedSignature);
        const receivedBuffer = Buffer.from(razorpay_signature);

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                error: 'Invalid payment signature'
            });
        }

        // UPDATE PAYMENT STATUS IN DATABASE
        const result = await pool.query(
            `UPDATE payments
             SET provider_payment_id = $1,
                 status = 'SUCCESS'
             WHERE order_id = $2
               AND provider_order_id = $3
             RETURNING id, order_id, status`,
            [
                razorpay_payment_id,
                Number(campusbite_order_id),
                razorpay_order_id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Matching payment record not found'
            });
        }

        res.json({
            message: 'Payment verified successfully',
            payment: result.rows[0]
        });

    } catch (error) {
        console.error('Payment verification error:', error.message);

        res.status(500).json({
            error: 'Unable to verify payment'
        });
    }
});


// START SERVER - MUST BE LAST
app.listen(PORT, () => {
    console.log(
        `CampusBite server running at http://localhost:${PORT}`
    );
});