# SimpleShop (Node.js core modules)

## Yêu cầu

- Node.js **>= 18**
- Backend/CLI chỉ dùng Node core modules cho phần logic (fs, path, http, crypto, url, querystring, stream, events, readline...)
- **Không dùng** Express/NestJS/ORM/HTTP clients
- Được dùng (tuỳ chọn): `nodemon`, `chalk` (đã cấu hình sẵn)

## Cấu trúc thư mục

```
src/
├── cli/
│   ├── commands/
│   ├── utils/
│   └── index.js
├── server/
│   ├── handlers/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   └── server.js
├── data/
├── models/
├── utils/
├── config.js
├── app.js
├── seed.js
└── .env.example
```

## Cài đặt

```bash
npm install
cp src/.env.example .env
```

## Seed dữ liệu mẫu

```bash
npm run seed
```

Tài khoản seed:
- Admin: `admin@shop.local` / `admin123`
- User: `a@gmail.com` / `123456`

## Chạy CLI

```bash
node src/app.js cli product list
node src/app.js cli product add --name="Test" --price=1000000 --stock=10 --category="Điện thoại"
node src/app.js cli category list
node src/app.js cli user register --name="Nguyễn Văn A" --email="a@gmail.com" --password="123456"
node src/app.js cli user login --email="a@gmail.com" --password="123456"
node src/app.js cli order create --userId=1 --products="1:2,3:1"
node src/app.js cli order list --userId=1
```

## Chạy Server

```bash
node src/app.js server
# hoặc
node src/server/server.js
```

Mặc định chạy ở `http://localhost:3000` (set `PORT` trong `.env` nếu muốn đổi).

## API endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login` → trả `{ token, user }`
- `GET /api/auth/profile` (header `Authorization: Bearer <token>`)

### Products

- `GET /api/products?search=...&category=...&limit=...`
- `GET /api/products/:id`
- `POST /api/products` (Admin)
- `PUT /api/products/:id` (Admin)
- `DELETE /api/products/:id` (Admin)

### Cart

- `GET /api/cart` (Auth)
- `POST /api/cart/add` (Auth) body: `{ "productId": 1, "quantity": 2 }`

### Orders

- `POST /api/orders` (Auth) tạo order từ cart, trừ stock, clear cart
- `GET /api/orders` (Auth)

## Ghi chú triển khai

- Password được hash bằng `crypto.pbkdf2Sync`.
- Token là JWT HS256 tự implement (`src/utils/jwt.js`).
- Dữ liệu lưu JSON trong `src/data/*.json` (tự tạo nếu chưa tồn tại).

