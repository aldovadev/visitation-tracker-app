import dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import bcrypt from 'bcrypt';

import db from '../config/database.js';
import userModel from '../models/user.model.js';
import roleModel from '../models/role.model.js';
import serviceModel from '../models/service.model.js';
import employeeModel from '../models/employee.model.js';
import visitStatusModel from '../models/visitStatus.model.js';
import visitorModel from '../models/visitor.model.js';
import trackingModel from '../models/tracking.model.js';
import otpModel from '../models/otp.model.js';

dotenv.config();

// Demo companies (beyond the default admin + demo company from bootstrap)
const DEMO_COMPANIES = [
  {
    companyName: 'Nusa Teknologi Indonesia',
    email: 'nusa@visitrack.demo',
    password: 'demo12345',
    phoneNumber: '081200000001',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
    serviceDuration: 30,
  },
  {
    companyName: 'Bintang Kreasi Digital',
    email: 'bintang@visitrack.demo',
    password: 'demo12345',
    phoneNumber: '081200000002',
    address: 'Jl. Gatot Subroto Kav. 12, Jakarta Selatan',
    serviceDuration: 60,
  },
  {
    companyName: 'Cahaya Solusi Abadi',
    email: 'cahaya@visitrack.demo',
    password: 'demo12345',
    phoneNumber: '081200000003',
    address: 'Jl. Rasuna Said B5, Jakarta Selatan',
    serviceDuration: 90,
  },
];

// Employee templates per company
const EMPLOYEE_SETS = [
  [
    { name: 'Andi Pratama', email: 'andi@nusa.demo', phone: '081300000001', gender: 'Male', position: 'Software Engineer', empId: 'NTI-001' },
    { name: 'Siti Rahayu', email: 'siti@nusa.demo', phone: '081300000002', gender: 'Female', position: 'Product Manager', empId: 'NTI-002' },
    { name: 'Budi Santoso', email: 'budi@nusa.demo', phone: '081300000003', gender: 'Male', position: 'DevOps Engineer', empId: 'NTI-003' },
    { name: 'Dewi Lestari', email: 'dewi@nusa.demo', phone: '081300000004', gender: 'Female', position: 'UI/UX Designer', empId: 'NTI-004' },
    { name: 'Reza Firmansyah', email: 'reza@nusa.demo', phone: '081300000005', gender: 'Male', position: 'QA Lead', empId: 'NTI-005' },
  ],
  [
    { name: 'Mega Putri', email: 'mega@bintang.demo', phone: '081300000011', gender: 'Female', position: 'Creative Director', empId: 'BKD-001' },
    { name: 'Fajar Nugroho', email: 'fajar@bintang.demo', phone: '081300000012', gender: 'Male', position: 'Marketing Lead', empId: 'BKD-002' },
    { name: 'Rina Wulandari', email: 'rina@bintang.demo', phone: '081300000013', gender: 'Female', position: 'Account Manager', empId: 'BKD-003' },
    { name: 'Dimas Aditya', email: 'dimas@bintang.demo', phone: '081300000014', gender: 'Male', position: 'Graphic Designer', empId: 'BKD-004' },
    { name: 'Laila Amira', email: 'laila@bintang.demo', phone: '081300000015', gender: 'Female', position: 'Content Strategist', empId: 'BKD-005' },
    { name: 'Hendra Wijaya', email: 'hendra@bintang.demo', phone: '081300000016', gender: 'Male', position: 'Social Media Manager', empId: 'BKD-006' },
  ],
  [
    { name: 'Agus Hermawan', email: 'agus@cahaya.demo', phone: '081300000021', gender: 'Male', position: 'Finance Manager', empId: 'CSA-001' },
    { name: 'Novi Anggraini', email: 'novi@cahaya.demo', phone: '081300000022', gender: 'Female', position: 'HR Director', empId: 'CSA-002' },
    { name: 'Yoga Prasetyo', email: 'yoga@cahaya.demo', phone: '081300000023', gender: 'Male', position: 'Operations Head', empId: 'CSA-003' },
    { name: 'Fitri Handayani', email: 'fitri@cahaya.demo', phone: '081300000024', gender: 'Female', position: 'Legal Counsel', empId: 'CSA-004' },
    { name: 'Bayu Setiawan', email: 'bayu@cahaya.demo', phone: '081300000025', gender: 'Male', position: 'IT Support Lead', empId: 'CSA-005' },
    { name: 'Maya Safitri', email: 'maya@cahaya.demo', phone: '081300000026', gender: 'Female', position: 'Admin Coordinator', empId: 'CSA-006' },
    { name: 'Wahyu Kurniawan', email: 'wahyu@cahaya.demo', phone: '081300000027', gender: 'Male', position: 'Procurement Officer', empId: 'CSA-007' },
  ],
];

// Visitor templates
const VISITOR_TEMPLATES = [
  { name: 'Rizal Mahendra', email: 'rizal.m@email.com', phone: '081400000001', gender: 'Male', address: 'Jl. Kebon Jeruk No. 10, Jakarta Barat', reason: 'Project kickoff meeting with engineering team' },
  { name: 'Putri Kusumawardani', email: 'putri.k@email.com', phone: '081400000002', gender: 'Female', address: 'Jl. Kemang Raya No. 22, Jakarta Selatan', reason: 'Quarterly business review presentation' },
  { name: 'Irfan Hakim', email: 'irfan.h@email.com', phone: '081400000003', gender: 'Male', address: 'Jl. Dago No. 88, Bandung', reason: 'Vendor coordination for new hardware procurement' },
  { name: 'Anisa Rahma', email: 'anisa.r@email.com', phone: '081400000004', gender: 'Female', address: 'Jl. Pemuda No. 55, Surabaya', reason: 'Interview for senior developer position' },
  { name: 'Denny Kurniawan', email: 'denny.k@email.com', phone: '081400000005', gender: 'Male', address: 'Jl. Diponegoro No. 33, Semarang', reason: 'Security audit follow-up discussion' },
  { name: 'Lina Marlina', email: 'lina.m@email.com', phone: '081400000006', gender: 'Female', address: 'Jl. Asia Afrika No. 77, Bandung', reason: 'Partnership proposal presentation' },
  { name: 'Arief Rahman', email: 'arief.r@email.com', phone: '081400000007', gender: 'Male', address: 'Jl. Cendrawasih No. 15, Makassar', reason: 'Annual contract renewal negotiation' },
  { name: 'Citra Dewi', email: 'citra.d@email.com', phone: '081400000008', gender: 'Female', address: 'Jl. Veteran No. 40, Malang', reason: 'UX research interview session' },
  { name: 'Tommy Susanto', email: 'tommy.s@email.com', phone: '081400000009', gender: 'Male', address: 'Jl. Pahlawan No. 62, Yogyakarta', reason: 'Infrastructure assessment and planning' },
  { name: 'Nadia Safira', email: 'nadia.s@email.com', phone: '081400000010', gender: 'Female', address: 'Jl. Imam Bonjol No. 28, Medan', reason: 'Customer onboarding walkthrough' },
  { name: 'Gilang Ramadhan', email: 'gilang.r@email.com', phone: '081400000011', gender: 'Male', address: 'Jl. Thamrin No. 51, Jakarta Pusat', reason: 'Executive meeting with board members' },
  { name: 'Ratna Sari', email: 'ratna.s@email.com', phone: '081400000012', gender: 'Female', address: 'Jl. Mangga Dua No. 18, Jakarta Utara', reason: 'Product demo for potential client' },
  { name: 'Eko Prasetyo', email: 'eko.p@email.com', phone: '081400000013', gender: 'Male', address: 'Jl. Rungkut No. 29, Surabaya', reason: 'Workshop on cloud migration strategy' },
  { name: 'Wulan Dari', email: 'wulan.d@email.com', phone: '081400000014', gender: 'Female', address: 'Jl. Ciputat Raya No. 44, Tangerang Selatan', reason: 'Legal documentation review' },
  { name: 'Faisal Akbar', email: 'faisal.a@email.com', phone: '081400000015', gender: 'Male', address: 'Jl. Kaliurang Km 8, Yogyakarta', reason: 'Technical consultation for API integration' },
  { name: 'Indah Permata', email: 'indah.p@email.com', phone: '081400000016', gender: 'Female', address: 'Jl. Soekarno-Hatta No. 99, Malang', reason: 'Training session for new CRM platform' },
  { name: 'Ridwan Fauzi', email: 'ridwan.f@email.com', phone: '081400000017', gender: 'Male', address: 'Jl. Gatot Subroto No. 71, Denpasar', reason: 'Monthly vendor performance evaluation' },
  { name: 'Sarah Amelia', email: 'sarah.a@email.com', phone: '081400000018', gender: 'Female', address: 'Jl. Sisingamangaraja No. 36, Medan', reason: 'Compliance audit preparation meeting' },
];

const STATUS_DISTRIBUTION = [
  { statusId: 1001, statusName: 'Waiting Approval' },
  { statusId: 1002, statusName: 'Approved' },
  { statusId: 1003, statusName: 'Rejected' },
  { statusId: 1005, statusName: 'On Going' },
  { statusId: 1002, statusName: 'Approved' },
  { statusId: 1001, statusName: 'Waiting Approval' },
];

const generateVisitNumber = (index) => `VST-${String(index + 1).padStart(4, '0')}`;

const daysFromNow = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
};

const seedDemoData = async () => {
  await db.authenticate();
  await db.sync();

  console.log('Seeding demo data...');

  // Get services for mapping
  const services = await serviceModel.findAll();
  const serviceByDuration = new Map(services.map(s => [s.duration, s]));

  // Seed companies
  const companyUsers = [];
  for (const company of DEMO_COMPANIES) {
    const service = serviceByDuration.get(company.serviceDuration);
    const [user] = await userModel.findOrCreate({
      where: { email: company.email },
      defaults: {
        companyName: company.companyName,
        email: company.email,
        password: await bcrypt.hash(company.password, 10),
        phoneNumber: company.phoneNumber,
        address: company.address,
        serviceId: String(service?.id || service?.duration || company.serviceDuration),
        userRole: 'Company',
        status: 'Active',
      },
    });
    companyUsers.push(user);
    console.log(`  Company: ${user.companyName}`);
  }

  // Seed employees per company
  let totalEmployees = 0;
  for (let i = 0; i < companyUsers.length; i++) {
    const company = companyUsers[i];
    const empSet = EMPLOYEE_SETS[i] || [];
    for (const emp of empSet) {
      await employeeModel.findOrCreate({
        where: { email: emp.email },
        defaults: {
          name: emp.name,
          email: emp.email,
          phoneNumber: emp.phone,
          gender: emp.gender,
          position: emp.position,
          address: company.address,
          companyId: company.id,
          employeeId: emp.empId,
          photoPath: null,
        },
      });
      totalEmployees++;
    }
  }
  console.log(`  Employees: ${totalEmployees}`);

  // Seed visitors across companies
  const allCompanyIds = companyUsers.map(u => u.id);
  let totalVisitors = 0;
  for (let i = 0; i < VISITOR_TEMPLATES.length; i++) {
    const tpl = VISITOR_TEMPLATES[i];
    const destCompany = companyUsers[i % companyUsers.length];
    const originCompany = companyUsers[(i + 1) % companyUsers.length];
    const statusEntry = STATUS_DISTRIBUTION[i % STATUS_DISTRIBUTION.length];
    const visitNumber = generateVisitNumber(i);

    const startOffset = -Math.floor(Math.random() * 10);
    const startDate = daysFromNow(startOffset);
    const endDate = daysFromNow(startOffset + 1);

    const [visitor, created] = await visitorModel.findOrCreate({
      where: { email: tpl.email },
      defaults: {
        name: tpl.name,
        email: tpl.email,
        phoneNumber: tpl.phone,
        gender: tpl.gender,
        address: tpl.address,
        startDate,
        endDate,
        visitReason: tpl.reason,
        visitNumber,
        originId: originCompany.id,
        destinationId: destCompany.id,
        statusId: statusEntry.statusId,
        photoPath: '',
        qrPath: null,
      },
    });

    if (created && statusEntry.statusId !== 1001) {
      await trackingModel.create({
        visitorId: visitor.id,
        visitNumber,
        statusFrom: 1001,
        statusTo: statusEntry.statusId,
      });
    }

    totalVisitors++;
  }
  console.log(`  Visitors: ${totalVisitors}`);
  console.log('Demo seed complete.');
};

try {
  await seedDemoData();
  process.exit(0);
} catch (error) {
  console.error('Demo seed failed:', error);
  process.exit(1);
}
