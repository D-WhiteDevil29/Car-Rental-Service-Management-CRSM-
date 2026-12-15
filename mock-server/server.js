const express = require('express');
const cors    = require('cors');
const jwt     = require('jsonwebtoken');
const http    = require('http');

const app        = express();
const server     = http.createServer(app);
const JWT_SECRET = 'crsm-mock-dev-secret-2024';
const PORT       = process.env.PORT  || 3000;
const EPORT      = process.env.EPORT || 3001;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// ─── Socket.IO stub ───────────────────────────────────────────────────────────
// Handles registerUser + emits roleChanged so the full flow works in mock mode.
let io;
try {
  const { Server } = require('socket.io');
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', socket => {
    socket.on('registerUser', userId => {
      if (userId) socket.join(`user:${userId}`);
    });
    socket.on('disconnect', () => {});
  });
} catch { io = null; }

// ─── Seed data ────────────────────────────────────────────────────────────────

let USERS = [
  // ── SuperAdmin ───────────────────────────────────────────────────────────────
  {
    _id:            'usr_superadmin_001',
    username:       'DigvijayShingare',
    email:          'digvijaygshingare29@gmail.com',
    password:       'super123',
    isAdmin:        true,
    isSuperAdmin:   true,
    canManageRoles: true,
    tokenVersion:   0,
    avatar:         null,
    createdAt:      '2024-01-01T00:00:00.000Z',
    updatedAt:      '2024-01-01T00:00:00.000Z',
  },
  // ── Admin with canManageRoles (granted by SuperAdmin for testing) ─────────────
  {
    _id:            'usr_admin_001',
    username:       'AdminUser',
    email:          'admin@crsm.in',
    password:       'admin123',
    isAdmin:        true,
    isSuperAdmin:   false,
    canManageRoles: true,
    tokenVersion:   0,
    avatar:         null,
    createdAt:      '2024-01-01T00:00:00.000Z',
    updatedAt:      '2024-01-01T00:00:00.000Z',
  },
  // ── Regular admin (no role-management permission) ─────────────────────────────
  {
    _id:            'usr_admin_002',
    username:       'SameerKadam',
    email:          'sameer@crsm.in',
    password:       'admin123',
    isAdmin:        true,
    isSuperAdmin:   false,
    canManageRoles: false,
    tokenVersion:   0,
    avatar:         null,
    createdAt:      '2024-02-10T00:00:00.000Z',
    updatedAt:      '2024-02-10T00:00:00.000Z',
  },
  // ── Regular users ─────────────────────────────────────────────────────────────
  {
    _id:            'usr_002',
    username:       'PriyaSharma',
    email:          'priya@example.com',
    password:       'user123',
    isAdmin:        false,
    isSuperAdmin:   false,
    canManageRoles: false,
    tokenVersion:   0,
    avatar:         null,
    createdAt:      '2024-03-15T10:00:00.000Z',
    updatedAt:      '2024-03-15T10:00:00.000Z',
  },
  {
    _id:            'usr_003',
    username:       'RahulMehta',
    email:          'rahul@example.com',
    password:       'user123',
    isAdmin:        false,
    isSuperAdmin:   false,
    canManageRoles: false,
    tokenVersion:   0,
    avatar:         null,
    createdAt:      '2024-05-20T10:00:00.000Z',
    updatedAt:      '2024-05-20T10:00:00.000Z',
  },
];

// Public folder images served by Vite at http://localhost:5173/
const CAR_IMG = '/images/car-image.jpeg';
const LOGO    = brand => `/brandLogos/${brand}.png`;

let CARS = [
  { _id: 'car_001', company: 'Toyota',       model: 'Fortuner',  year: 2023, type: 'SUV',      color: 'Phantom Brown',      price_per_day: 2500, available: true,  number_plate: 'MH12AB1234', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('toyota')],    created_at: '2024-01-10T00:00:00.000Z', updated_at: '2024-01-10T00:00:00.000Z' },
  { _id: 'car_002', company: 'Honda',        model: 'City',      year: 2024, type: 'Sedan',    color: 'Radiant Red',        price_per_day: 1500, available: true,  number_plate: 'MH14CD5678', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('honda')],     created_at: '2024-01-15T00:00:00.000Z', updated_at: '2024-01-15T00:00:00.000Z' },
  { _id: 'car_003', company: 'Maruti',       model: 'Swift',     year: 2024, type: 'Hatchback',color: 'Pearl Arctic White', price_per_day:  999, available: true,  number_plate: 'MH01EF9012', banner_image: CAR_IMG, images: [CAR_IMG],                     created_at: '2024-02-01T00:00:00.000Z', updated_at: '2024-02-01T00:00:00.000Z' },
  { _id: 'car_004', company: 'Audi',         model: 'Q5',        year: 2023, type: 'Luxury',   color: 'Daytona Gray',       price_per_day: 5000, available: false, number_plate: 'MH03GH3456', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('audi')],      created_at: '2024-02-10T00:00:00.000Z', updated_at: '2024-02-10T00:00:00.000Z' },
  { _id: 'car_005', company: 'Kia',          model: 'Seltos',    year: 2024, type: 'SUV',      color: 'Gravity Grey',       price_per_day: 2200, available: true,  number_plate: 'MH04IJ7890', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('kia')],       created_at: '2024-03-01T00:00:00.000Z', updated_at: '2024-03-01T00:00:00.000Z' },
  { _id: 'car_006', company: 'Hyundai',      model: 'Creta',     year: 2024, type: 'SUV',      color: 'Titan Grey',         price_per_day: 1800, available: true,  number_plate: 'MH12KL1122', banner_image: CAR_IMG, images: [CAR_IMG],                     created_at: '2024-03-15T00:00:00.000Z', updated_at: '2024-03-15T00:00:00.000Z' },
  { _id: 'car_007', company: 'Tata',         model: 'Nexon',     year: 2024, type: 'SUV',      color: 'Calgary White',      price_per_day: 1600, available: true,  number_plate: 'MH09MN3344', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('tata')],      created_at: '2024-04-01T00:00:00.000Z', updated_at: '2024-04-01T00:00:00.000Z' },
  { _id: 'car_008', company: 'Mercedes-Benz',model: 'C-Class',   year: 2023, type: 'Luxury',   color: 'Obsidian Black',     price_per_day: 7500, available: true,  number_plate: 'MH01OP5566', banner_image: CAR_IMG, images: [CAR_IMG, LOGO('mercedes')],  created_at: '2024-04-10T00:00:00.000Z', updated_at: '2024-04-10T00:00:00.000Z' },
];

const mkOrder = (id, user, emailId, clientName, contact, city, carId, carName, carModel, carReg, carYear, carType, ppd, startDate, startTime, endDate, endTime, km, fuel, accessories, status, createdAt, updatedAt) => ({
  _id: id, clientName, emailId, contactNumber: contact, city,
  carName, carModel, carRegistrationNumber: carReg, leaseVehicleNumber: `LSE-${id.slice(-3)}`,
  carRegistrationYear: carYear, carType, price_per_day: ppd,
  tripStartDate: `${startDate}T00:00:00.000Z`, tripStartTime: startTime,
  tripEndDate:   `${endDate}T00:00:00.000Z`,   tripEndTime: endDate === startDate ? startTime : endTime,
  kilometerReadings: km, carReadings: fuel, accessories,
  orderStatus: status, user, car: carId, bannerImage: CAR_IMG,
  createdAt: `${createdAt}T08:00:00.000Z`, updatedAt: `${updatedAt}T08:00:00.000Z`,
});

let ORDERS = [
  mkOrder('ord_001','usr_002','priya@example.com','PriyaSharma','9876543210','Pune','car_001','Toyota','Fortuner','MH12AB1234',2023,'SUV',2500,'2026-12-15','10:00','2026-12-18','10:00',45230,'3/4 Full',['Jack','Spare Wheel','Toolkit','Car Charger','Sun Visor'],'Confirmed','2026-12-10','2026-12-10'),
  mkOrder('ord_003','usr_002','priya@example.com','PriyaSharma','9876543210','Nashik','car_003','Maruti','Swift','MH01EF9012',2024,'Hatchback',999,'2026-11-01','08:00','2026-11-03','20:00',5600,'1/2 Full',['Spare Wheel','Emergency Reflector','Toolkit'],'Completed','2026-10-28','2026-11-03'),
  mkOrder('ord_005','usr_002','priya@example.com','PriyaSharma','9876543210','Pune','car_005','Kia','Seltos','MH04IJ7890',2024,'SUV',2200,'2026-12-25','09:00','2026-12-27','09:00',8700,'3/4 Full',['Jack','Spare Wheel','Perfume','Mobile Stand'],'Pending','2026-12-09','2026-12-09'),
  mkOrder('ord_006','usr_002','priya@example.com','PriyaSharma','9876543210','Mumbai','car_002','Honda','City','MH14CD5678',2024,'Sedan',1500,'2026-10-10','09:00','2026-10-12','18:00',12300,'Full',['Jack','Spare Wheel','Neck Cushion','Car Charger'],'Completed','2026-10-08','2026-10-12'),
  mkOrder('ord_007','usr_002','priya@example.com','PriyaSharma','9876543210','Nashik','car_006','Hyundai','Creta','MH12KL1122',2024,'SUV',1800,'2026-09-20','10:00','2026-09-25','10:00',18200,'3/4 Full',['Jack','Spare Wheel','Toolkit','Music System','Pillow'],'Completed','2026-09-18','2026-09-25'),
  mkOrder('ord_008','usr_002','priya@example.com','PriyaSharma','9876543210','Pune','car_004','Audi','Q5','MH03GH3456',2023,'Luxury',5000,'2026-09-05','11:00','2026-09-07','11:00',28900,'Full',['Jack','Spare Wheel','Car Body Cover'],'Cancelled','2026-09-01','2026-09-04'),
  mkOrder('ord_009','usr_002','priya@example.com','PriyaSharma','9876543210','Pune','car_005','Kia','Seltos','MH04IJ7890',2024,'SUV',2200,'2026-08-15','09:00','2026-08-17','09:00',6400,'3/4 Full',['Jack','Spare Wheel','Mobile Stand','Sun Visor'],'Completed','2026-08-12','2026-08-17'),
  mkOrder('ord_010','usr_002','priya@example.com','PriyaSharma','9876543210','Mumbai','car_007','Tata','Nexon','MH09MN3344',2024,'SUV',1600,'2026-07-20','10:00','2026-07-22','10:00',4200,'1/2 Full',['Spare Wheel','Toolkit','Car Charger'],'Completed','2026-07-18','2026-07-22'),
  mkOrder('ord_011','usr_002','priya@example.com','PriyaSharma','9876543210','Pune','car_008','Mercedes-Benz','C-Class','MH01OP5566',2023,'Luxury',7500,'2026-06-10','11:00','2026-06-12','11:00',38200,'Full',['Jack','Spare Wheel','Toolkit','Perfume','Neck Cushion','Car Body Cover'],'Completed','2026-06-08','2026-06-12'),
  mkOrder('ord_012','usr_002','priya@example.com','PriyaSharma','9876543210','Nashik','car_003','Maruti','Swift','MH01EF9012',2024,'Hatchback',999,'2026-05-05','08:00','2026-05-07','18:00',3100,'1/4 Full',['Spare Wheel','Emergency Reflector'],'Completed','2026-05-03','2026-05-07'),
  mkOrder('ord_002','usr_003','rahul@example.com','RahulMehta','9123456789','Mumbai','car_002','Honda','City','MH14CD5678',2024,'Sedan',1500,'2026-12-20','09:00','2026-12-22','18:00',12400,'Full',['Jack','Spare Wheel'],'Pending','2026-12-11','2026-12-11'),
  mkOrder('ord_004','usr_003','rahul@example.com','RahulMehta','9123456789','Pune','car_004','Audi','Q5','MH03GH3456',2023,'Luxury',5000,'2026-12-05','11:00','2026-12-08','11:00',28900,'Full',['Jack','Spare Wheel','Toolkit','Car Charger'],'Cancelled','2026-12-01','2026-12-04'),
  mkOrder('ord_013','usr_003','rahul@example.com','RahulMehta','9123456789','Nashik','car_006','Hyundai','Creta','MH12KL1122',2024,'SUV',1800,'2026-11-15','10:00','2026-11-17','10:00',9800,'3/4 Full',['Spare Wheel','Sun Visor','Mobile Stand'],'Completed','2026-11-12','2026-11-17'),
];

// ─── Mock audit log data ──────────────────────────────────────────────────────

const userRef  = id => { const u = USERS.find(x => x._id === id); return u ? { _id: u._id, username: u.username, email: u.email, avatar: u.avatar, isSuperAdmin: u.isSuperAdmin } : null; };

let AUDIT_LOGS = [
  { _id: 'log_001', action: 'MANAGE_ROLES_GRANTED', performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_admin_001'),  details: 'DigvijayShingare granted role-management access for AdminUser',  ipAddress: '::1', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),  updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()  },
  { _id: 'log_002', action: 'PROMOTED',             performedBy: userRef('usr_admin_001'),       targetUser: userRef('usr_admin_002'),  details: 'AdminUser promoted SameerKadam to Admin',                       ipAddress: '::1', createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),  updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()  },
  { _id: 'log_003', action: 'PROMOTED',             performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_002'),        details: 'DigvijayShingare promoted PriyaSharma to Admin',                 ipAddress: '::1', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
  { _id: 'log_004', action: 'DEMOTED',              performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_002'),        details: 'DigvijayShingare demoted PriyaSharma from Admin',                ipAddress: '::1', createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString() },
  { _id: 'log_005', action: 'MANAGE_ROLES_REVOKED', performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_admin_002'),  details: 'DigvijayShingare revoked role-management access for SameerKadam', ipAddress: '::1', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { _id: 'log_006', action: 'PROMOTED',             performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_003'),        details: 'DigvijayShingare promoted RahulMehta to Admin',                  ipAddress: '::1', createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
  { _id: 'log_007', action: 'DEMOTED',              performedBy: userRef('usr_superadmin_001'), targetUser: userRef('usr_003'),        details: 'DigvijayShingare demoted RahulMehta from Admin',                 ipAddress: '::1', createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const nextId = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

const makeToken = user =>
  jwt.sign(
    {
      _id:            user._id,
      email:          user.email,
      username:       user.username,
      isAdmin:        user.isAdmin        || false,
      isSuperAdmin:   user.isSuperAdmin   || false,
      canManageRoles: user.canManageRoles || false,
      tokenVersion:   user.tokenVersion  ?? 0,
    },
    JWT_SECRET,
    { expiresIn: '365d' }
  );

// Permissive auth: never rejects — tries verify, falls back to decode, falls back to guest.
const auth = (req, res, next) => {
  let token = req.header('Authorization');
  if (token?.startsWith('Bearer ')) token = token.slice(7);

  if (!token) {
    req.user = { _id: 'usr_002', email: 'priya@example.com', username: 'PriyaSharma', isAdmin: false, isSuperAdmin: false, canManageRoles: false };
    return next();
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    const decoded = jwt.decode(token);
    if (decoded) {
      const mockUser = USERS.find(u => u.email === decoded.email);
      req.user = mockUser
        ? { ...decoded, _id: mockUser._id, isAdmin: mockUser.isAdmin, isSuperAdmin: mockUser.isSuperAdmin, canManageRoles: mockUser.canManageRoles }
        : { ...decoded, _id: decoded._id || decoded.sub || 'usr_002', isSuperAdmin: false, canManageRoles: false };
    } else {
      req.user = { _id: 'usr_002', email: 'priya@example.com', username: 'PriyaSharma', isAdmin: false, isSuperAdmin: false, canManageRoles: false };
    }
  }
  next();
};

const adminOnly = (req, res, next) => {
  if (!req.user?.isAdmin)
    return res.status(403).json({ message: 'Admin access required. Use admin@crsm.in / admin123 or digvijaygshingare29@gmail.com / super123' });
  next();
};

const canManageRolesOnly = (req, res, next) => {
  if (!req.user?.isSuperAdmin && !req.user?.canManageRoles)
    return res.status(403).json({ message: 'Insufficient permissions to manage roles' });
  next();
};

const superAdminOnly = (req, res, next) => {
  if (!req.user?.isSuperAdmin)
    return res.status(403).json({ message: 'SuperAdmin access required. Use digvijaygshingare29@gmail.com / super123' });
  next();
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────

app.post('/auth/signup', (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !email || !password)
    return res.status(400).json({ success: false, message: 'All fields are required' });
  if (username.length < 6)
    return res.status(400).json({ success: false, error: { details: [{ message: 'Username must be at least 6 characters' }] } });
  if (USERS.find(u => u.email === email))
    return res.status(409).json({ success: false, message: 'User already exists, please login' });

  const user = {
    _id: nextId('usr'), username, email, password,
    isAdmin: false, isSuperAdmin: false, canManageRoles: false, tokenVersion: 0,
    avatar: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  USERS.push(user);
  res.status(201).json({ success: true, message: 'Account created successfully!' });
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required' });

  const user = USERS.find(u => u.email === email);
  if (!user || user.password !== password)
    return res.status(401).json({ success: false, message: 'Authentication failed, email or password is incorrect' });

  const { password: _, ...userData } = user;
  res.json({ success: true, message: 'Logged in successfully!', jwtToken: makeToken(user), user: userData });
});

app.get('/auth/current-user/:id', auth, (req, res) => {
  const user = USERS.find(u => u._id === req.params.id || u._id === req.user._id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const { password: _, ...userData } = user;
  res.json({ success: true, user: userData });
});

// Re-reads latest user state from mock store — mirrors the real server behaviour.
app.get('/auth/refresh', auth, (req, res) => {
  const user = USERS.find(u => u._id === req.user._id || u.email === req.user.email);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const { password: _, ...userData } = user;
  res.json({ success: true, jwtToken: makeToken(user), user: userData });
});

app.get('/api/auth/profile', auth, (req, res) => {
  const user = USERS.find(u => u._id === req.user._id || u.email === req.user.email);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const { password: _, ...userData } = user;
  res.json({ success: true, user: userData });
});

// ─── CARS ─────────────────────────────────────────────────────────────────────

app.get('/admin/cars',      (req, res) => res.json({ cars: CARS }));
app.get('/admin/cars/:id',  (req, res) => {
  const car = CARS.find(c => c._id === req.params.id);
  if (!car) return res.status(404).json({ message: 'Car not found' });
  res.json({ car });
});
app.post('/admin/add-car', (req, res) => {
  const { company, model, year, type, color, price_per_day, number_plate, banner_image_url, images_urls } = req.body || {};
  if (!company || !model || !year || !price_per_day || !number_plate)
    return res.status(400).json({ message: 'Company, model, year, price, and number plate are required' });
  if (CARS.find(c => c.number_plate === number_plate))
    return res.status(400).json({ message: 'A car with this number plate already exists' });
  const car = { _id: nextId('car'), company, model, year: Number(year), type: type || 'Sedan', color: color || 'White', price_per_day: Number(price_per_day), available: true, number_plate, banner_image: banner_image_url || '', images: images_urls || [], created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  CARS.push(car);
  res.status(201).json({ success: true, car });
});
app.put('/admin/update-car/:id', (req, res) => {
  const idx = CARS.findIndex(c => c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Car not found' });
  const { banner_image_url, images_urls, ...rest } = req.body || {};
  CARS[idx] = { ...CARS[idx], ...rest, banner_image: banner_image_url || CARS[idx].banner_image, images: images_urls || CARS[idx].images, updated_at: new Date().toISOString() };
  res.json({ success: true, car: CARS[idx] });
});
app.delete('/admin/delete-car/:id', auth, adminOnly, (req, res) => {
  const idx = CARS.findIndex(c => c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Car not found' });
  CARS.splice(idx, 1);
  res.json({ message: 'Car deleted successfully' });
});

// ─── ORDERS ───────────────────────────────────────────────────────────────────

app.post('/api/orders/create', auth, (req, res) => {
  const { carId, ...rest } = req.body || {};
  if (!carId) return res.status(400).json({ message: 'carId is required' });
  const car = CARS.find(c => c._id === carId);
  if (!car) return res.status(404).json({ message: 'Car not found' });
  const order = { _id: nextId('ord'), ...rest, car: carId, user: req.user._id, orderStatus: 'Pending', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  ORDERS.push(order);
  res.status(201).json(order);
});

app.get('/api/orders/admin', auth, adminOnly, (req, res) => res.json(ORDERS));

app.get('/api/orders/cars/:id/bookings', auth, (req, res) => {
  const bookings = ORDERS
    .filter(o => o.car === req.params.id && ['Pending','Confirmed'].includes(o.orderStatus))
    .map(o => ({ tripStartDate: o.tripStartDate, tripStartTime: o.tripStartTime, tripEndDate: o.tripEndDate, tripEndTime: o.tripEndTime, orderStatus: o.orderStatus }));
  res.json(bookings);
});

app.get('/api/orders', auth, (req, res) => {
  let userOrders = ORDERS.filter(o => o.user === req.user._id);
  if (!userOrders.length && req.user.email) userOrders = ORDERS.filter(o => o.emailId === req.user.email);
  if (!userOrders.length) userOrders = ORDERS.filter(o => o.user === 'usr_002');
  res.json(userOrders);
});

app.patch('/api/orders/extend/:id', auth, adminOnly, (req, res) => {
  const idx = ORDERS.findIndex(o => o._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });
  ORDERS[idx] = { ...ORDERS[idx], tripEndDate: req.body.newTripEndDate, tripEndTime: req.body.newTripEndTime, updatedAt: new Date().toISOString() };
  res.json({ message: 'Order extended successfully', order: ORDERS[idx] });
});

app.put('/api/orders/:id', auth, (req, res) => {
  const idx = ORDERS.findIndex(o => o._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });
  ORDERS[idx] = { ...ORDERS[idx], ...req.body, updatedAt: new Date().toISOString() };
  res.json(ORDERS[idx]);
});

app.delete('/api/orders/:id', auth, (req, res) => {
  const idx = ORDERS.findIndex(o => o._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });
  ORDERS.splice(idx, 1);
  res.json({ message: 'Order deleted successfully' });
});

// ─── ADMIN USERS ─────────────────────────────────────────────────────────────
// IMPORTANT: specific sub-paths must come BEFORE /:id wildcard.

// Audit log — all admins can view
app.get('/admin/user/audit-logs', auth, adminOnly, (req, res) => {
  const { page = 1, limit = 15, action } = req.query;
  let filtered = action && action !== 'all' ? AUDIT_LOGS.filter(l => l.action === action) : [...AUDIT_LOGS];
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const total = filtered.length;
  const pages = Math.ceil(total / limit);
  const logs  = filtered.slice((page - 1) * limit, page * limit);
  res.json({ success: true, logs, total, page: Number(page), pages });
});

// All users list
app.get('/admin/user', auth, adminOnly, (req, res) => {
  res.json({ users: USERS.map(({ password: _, ...u }) => u) });
});

// Delete all (superAdmin only in mock)
app.delete('/admin/user', auth, superAdminOnly, (req, res) => {
  USERS = USERS.filter(u => u.isSuperAdmin);
  res.json({ success: true, message: 'Users deleted' });
});

// Toggle isAdmin — SuperAdmin or admin with canManageRoles
app.patch('/admin/user/:id/role', auth, canManageRolesOnly, (req, res) => {
  const targetIdx = USERS.findIndex(u => u._id === req.params.id);
  if (targetIdx === -1) return res.status(404).json({ success: false, message: 'User not found' });

  const actor  = USERS.find(u => u._id === req.user._id || u.email === req.user.email);
  const target = USERS[targetIdx];

  if (target.isSuperAdmin) return res.status(403).json({ success: false, message: 'SuperAdmin role cannot be modified' });
  if (actor?._id === target._id) return res.status(400).json({ success: false, message: 'Cannot modify your own role' });

  const newIsAdmin = !target.isAdmin;
  USERS[targetIdx] = {
    ...target,
    isAdmin:        newIsAdmin,
    canManageRoles: newIsAdmin ? target.canManageRoles : false,
    tokenVersion:   (target.tokenVersion || 0) + 1,
    updatedAt:      new Date().toISOString(),
  };

  // Audit entry
  const log = {
    _id: nextId('log'),
    action:      newIsAdmin ? 'PROMOTED' : 'DEMOTED',
    performedBy: userRef(actor?._id || req.user._id),
    targetUser:  userRef(target._id),
    details:     `${actor?.username || req.user.username} ${newIsAdmin ? 'promoted' : 'demoted'} ${target.username} ${newIsAdmin ? 'to Admin' : 'from Admin'}`,
    ipAddress:   req.ip,
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };
  AUDIT_LOGS.unshift(log);

  // Emit socket event to target user
  if (io) {
    io.to(`user:${target._id}`).emit('roleChanged', {
      newIsAdmin,
      newCanManageRoles: USERS[targetIdx].canManageRoles,
      message: newIsAdmin ? 'You have been granted Admin access.' : 'Your Admin access has been revoked.',
    });
  }

  const { password: _, ...userData } = USERS[targetIdx];
  res.json({ success: true, message: `User ${newIsAdmin ? 'promoted to Admin' : 'demoted from Admin'}`, user: userData });
});

// Toggle canManageRoles — SuperAdmin only
app.patch('/admin/user/:id/manage-roles', auth, superAdminOnly, (req, res) => {
  const targetIdx = USERS.findIndex(u => u._id === req.params.id);
  if (targetIdx === -1) return res.status(404).json({ success: false, message: 'User not found' });

  const actor  = USERS.find(u => u._id === req.user._id || u.email === req.user.email);
  const target = USERS[targetIdx];

  if (target.isSuperAdmin) return res.status(403).json({ success: false, message: 'SuperAdmin permissions cannot be modified' });
  if (actor?._id === target._id) return res.status(400).json({ success: false, message: 'Cannot modify your own permissions' });
  if (!target.isAdmin) return res.status(400).json({ success: false, message: 'User must be an Admin first' });

  const newCanManage = !target.canManageRoles;
  USERS[targetIdx] = { ...target, canManageRoles: newCanManage, tokenVersion: (target.tokenVersion || 0) + 1, updatedAt: new Date().toISOString() };

  const log = {
    _id: nextId('log'),
    action:      newCanManage ? 'MANAGE_ROLES_GRANTED' : 'MANAGE_ROLES_REVOKED',
    performedBy: userRef(actor?._id || req.user._id),
    targetUser:  userRef(target._id),
    details:     `${actor?.username || req.user.username} ${newCanManage ? 'granted' : 'revoked'} role-management access for ${target.username}`,
    ipAddress:   req.ip,
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };
  AUDIT_LOGS.unshift(log);

  if (io) {
    io.to(`user:${target._id}`).emit('roleChanged', {
      newIsAdmin: target.isAdmin,
      newCanManageRoles: newCanManage,
      message: newCanManage ? 'You have been granted role-management permissions.' : 'Your role-management permissions have been revoked.',
    });
  }

  const { password: _, ...userData } = USERS[targetIdx];
  res.json({ success: true, message: `Role-management ${newCanManage ? 'granted' : 'revoked'}`, user: userData });
});

// Individual user CRUD (/:id — after all specific paths)
app.get('/admin/user/:id', auth, adminOnly, (req, res) => {
  const user = USERS.find(u => u._id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password: _, ...userData } = user;
  res.json({ success: true, user: userData });
});

app.put('/admin/user/:id', auth, adminOnly, (req, res) => {
  const idx = USERS.findIndex(u => u._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  USERS[idx] = { ...USERS[idx], ...req.body, updatedAt: new Date().toISOString() };
  const { password: _, ...userData } = USERS[idx];
  res.json(userData);
});

app.delete('/admin/user/:id', auth, adminOnly, (req, res) => {
  const idx = USERS.findIndex(u => u._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  if (USERS[idx].isSuperAdmin) return res.status(403).json({ message: 'Cannot delete SuperAdmin' });
  USERS.splice(idx, 1);
  res.json({ message: 'User removed' });
});

// ─── USER PROFILE ─────────────────────────────────────────────────────────────

app.put('/api/users/update/:id', auth, (req, res) => {
  const idx = USERS.findIndex(u => u._id === req.params.id || u._id === req.user._id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  USERS[idx] = { ...USERS[idx], ...req.body, updatedAt: new Date().toISOString() };
  const { password: _, ...userData } = USERS[idx];
  res.json({ success: true, user: userData });
});

// ─── CHAT ─────────────────────────────────────────────────────────────────────

app.post('/api/chat/start',      auth, (req, res) => res.json({ chatId: nextId('chat'), message: 'Chat started (mock)' }));
app.get('/api/chat/list/:userId',auth, (req, res) => res.json([]));

// ─── EMAIL SERVER (port 3001) ─────────────────────────────────────────────────

const emailApp = express();
emailApp.use(express.json());
emailApp.use(cors({ origin: '*' }));
emailApp.post('/api/send-email', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ message: 'All fields are required' });
  console.log(`\n  [Mock Email] From: ${name} <${email}>\n  ${message}\n`);
  res.json({ message: 'Email sent successfully' });
});

// ─── Start ────────────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log('\n  ╔══════════════════════════════════════════════╗');
  console.log('  ║         CRSM Mock Server Running             ║');
  console.log('  ╠══════════════════════════════════════════════╣');
  console.log(`  ║  API   →  http://localhost:${PORT}               ║`);
  console.log(`  ║  Email →  http://localhost:${EPORT}               ║`);
  console.log('  ╠══════════════════════════════════════════════╣');
  console.log('  ║  SuperAdmin:  digvijaygshingare29@gmail.com  ║');
  console.log('  ║               super123                       ║');
  console.log('  ╠══════════════════════════════════════════════╣');
  console.log('  ║  Admin+Mgmt:  admin@crsm.in / admin123       ║');
  console.log('  ║  Admin:       sameer@crsm.in / admin123      ║');
  console.log('  ╠══════════════════════════════════════════════╣');
  console.log('  ║  User:        priya@example.com / user123    ║');
  console.log('  ║  User:        rahul@example.com / user123    ║');
  console.log('  ╚══════════════════════════════════════════════╝\n');
});

emailApp.listen(EPORT, () => {});
