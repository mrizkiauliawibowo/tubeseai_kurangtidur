# Toko & Gudang Microservices System

## Teknologi:
- Docker & Docker Compose
- GraphQL (4 microservices terpisah)
- MySQL XAMPP (4 database terpisah)
- Node.js

## Struktur Kelompok:
- **Kelompok A (Toko):**
  - Product Service (orang 1)
  - Order Service (orang 2)
  
- **Kelompok B (Gudang):**
  - Inventory Service (orang 3)
  - Shipping Service (orang 4)

## Setup:

### 1. Prasyarat:
- Docker Desktop installed & running
- XAMPP installed (Apache & MySQL)
- Node.js 16+ (untuk development)

### 2. Setup Database:
1. Start XAMPP Control Panel
2. Start Apache & MySQL
3. Buka phpMyAdmin (http://localhost/phpmyadmin)
4. Buat 4 database:
   - product_db
   - order_db
   - inventory_db
   - shipping_db

### 3. Jalankan Microservices:
```bash
# Di folder utama:
docker-compose down
docker-compose build --no-cache
docker-compose up