
const pool = require('./config/db');
const menuItems = require('./menuData');

async function seedMenu() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        for (const item of menuItems) {
            await client.query(
                `INSERT INTO menu_items
                (
                    id,
                    category,
                    food_type,
                    item_name,
                    description,
                    price_paise,
                    image,
                    preparation_time,
                    availability_status
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)

                ON CONFLICT (id)
                DO UPDATE SET
                    category = EXCLUDED.category,
                    food_type = EXCLUDED.food_type,
                    item_name = EXCLUDED.item_name,
                    description = EXCLUDED.description,
                    price_paise = EXCLUDED.price_paise,
                    image = EXCLUDED.image,
                    preparation_time = EXCLUDED.preparation_time,
                    availability_status = EXCLUDED.availability_status`,
                [
                    item.id,
                    item.category,
                    item.food_type,
                    item.item_name,
                    item.description,
                    item.price * 100,
                    item.image,
                    item.preparation_time,
                    item.availability_status
                ]
            );
        }

        await client.query(`
            SELECT setval(
                pg_get_serial_sequence('menu_items', 'id'),
                COALESCE((SELECT MAX(id) FROM menu_items), 1),
                true
            )
        `);

        await client.query('COMMIT');

        console.log('Menu uploaded successfully!');
        console.log('Total menu items:', menuItems.length);

    } catch (error) {
        await client.query('ROLLBACK');
        console.log('Menu upload failed:', error.message);

    } finally {
        client.release();
        await pool.end();
    }
}

seedMenu();
