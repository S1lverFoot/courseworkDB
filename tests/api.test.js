const test = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = process.env.API_URL || 'http://localhost:3000';

test('GET /health returns ok and connected db', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    assert.equal(res.status, 200);

    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.db, 'connected');
});

test('GET /categories and /brands return arrays', async () => {
    const [catRes, brandRes] = await Promise.all([
        fetch(`${BASE_URL}/categories`),
                                                 fetch(`${BASE_URL}/brands`),
    ]);

    assert.equal(catRes.status, 200);
    assert.equal(brandRes.status, 200);

    const categories = await catRes.json();
    const brands = await brandRes.json();

    assert.ok(Array.isArray(categories) && categories.length > 0);
    assert.ok(Array.isArray(brands) && brands.length > 0);
});

test('POST -> GET -> PATCH -> DELETE /products lifecycle', async () => {
    const categories = await (await fetch(`${BASE_URL}/categories`)).json();
    const brands = await (await fetch(`${BASE_URL}/brands`)).json();

    const payload = {
        name: 'Integration Test Item',
        price: 199.99,
        stock_quantity: 3,
        category_id: categories[0].category_id,
        brand_id: brands[0].brand_id,
        is_available: true,
    };

    const createRes = await fetch(`${BASE_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.product_id);
    assert.equal(created.name, 'Integration Test Item');

    const getRes = await fetch(`${BASE_URL}/products/${created.product_id}`);
    assert.equal(getRes.status, 200);
    const fetched = await getRes.json();
    assert.equal(fetched.product_id, created.product_id);

    const patchRes = await fetch(`${BASE_URL}/products/${created.product_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock_quantity: 10 }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.stock_quantity, 10);

    const delRes = await fetch(`${BASE_URL}/products/${created.product_id}`, {
        method: 'DELETE',
    });
    assert.equal(delRes.status, 204);
});
