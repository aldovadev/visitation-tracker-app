import bcrypt from 'bcrypt';

import db from '../config/database.js';
import userModel from '../models/user.model.js';
import roleModel from '../models/role.model.js';
import serviceModel from '../models/service.model.js';
import otpModel from '../models/otp.model.js';
import employeeModel from '../models/employee.model.js';
import visitStatusModel from '../models/visitStatus.model.js';
import visitorModel from '../models/visitor.model.js';
import trackingModel from '../models/tracking.model.js';

const DEFAULT_ROLES = ['Admin', 'Company'];

const DEFAULT_SERVICES = [
    { name: 'Platform Administration', duration: 0 },
    { name: 'General Meeting', duration: 30 },
    { name: 'Vendor Coordination', duration: 60 },
    { name: 'Executive Session', duration: 90 }
];

const DEFAULT_VISIT_STATUSES = [
    { statusId: 1001, statusName: 'Waiting Approval' },
    { statusId: 1002, statusName: 'Approved' },
    { statusId: 1003, statusName: 'Rejected' },
    { statusId: 1004, statusName: 'Cancelled' },
    { statusId: 1005, statusName: 'On Going' },
    { statusId: 1006, statusName: 'Waiting Photo Upload' }
];

const LEGACY_ADMIN_EMAILS = ['admin@visitrack.local', 'admin@visitrack.test'];

const shouldSeedAdmin = () => String(process.env.ADMIN_SEED_ENABLED ?? 'true').toLowerCase() !== 'false';
const shouldSeedCompany = () => String(process.env.COMPANY_SEED_ENABLED ?? 'true').toLowerCase() !== 'false';

const ensureBaseRoles = async () => {
    for (const roleName of DEFAULT_ROLES) {
        await roleModel.findOrCreate({
            where: { name: roleName },
            defaults: { name: roleName }
        });
    }
};

const ensureVisitStatuses = async () => {
    for (const status of DEFAULT_VISIT_STATUSES) {
        await visitStatusModel.findOrCreate({
            where: { statusId: status.statusId },
            defaults: status
        });
    }
};

const ensureServices = async () => {
    const servicesByDuration = new Map();

    for (const service of DEFAULT_SERVICES) {
        const [seededService] = await serviceModel.findOrCreate({
            where: { duration: service.duration },
            defaults: service
        });

        servicesByDuration.set(service.duration, seededService);
    }

    return servicesByDuration;
};

const hashSeedPassword = async (plainPassword) => bcrypt.hash(plainPassword, 10);

const ensureSeedUser = async ({
    enabled,
    email,
    legacyEmails = [],
    companyName,
    password,
    phoneNumber,
    address,
    serviceId,
    userRole,
    status
}) => {
    if (!enabled) {
        return null;
    }

    const existingUser = await userModel.findOne({
        where: {
            email: [email, ...legacyEmails]
        }
    });

    if (existingUser) {
        let shouldSave = false;

        if (existingUser.email !== email) {
            existingUser.email = email;
            shouldSave = true;
        }

        if (existingUser.companyName !== companyName) {
            existingUser.companyName = companyName;
            shouldSave = true;
        }

        if (existingUser.phoneNumber !== phoneNumber) {
            existingUser.phoneNumber = phoneNumber;
            shouldSave = true;
        }

        if (existingUser.address !== address) {
            existingUser.address = address;
            shouldSave = true;
        }

        if (String(existingUser.serviceId) !== String(serviceId)) {
            existingUser.serviceId = String(serviceId);
            shouldSave = true;
        }

        if (existingUser.userRole !== userRole) {
            existingUser.userRole = userRole;
            shouldSave = true;
        }

        if (existingUser.status !== status) {
            existingUser.status = status;
            shouldSave = true;
        }

        if (shouldSave) {
            await existingUser.save();
        }

        return existingUser;
    }

    const hashedPassword = await hashSeedPassword(password);

    return userModel.create({
        companyName,
        email,
        password: hashedPassword,
        phoneNumber,
        address,
        serviceId: String(serviceId),
        userRole,
        status,
        refreshToken: null
    });
};

const ensureAdminAccount = async (servicesByDuration) => {
    const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@visitrack.com';
    const defaultAdminService = servicesByDuration.get(0);

    return ensureSeedUser({
        enabled: shouldSeedAdmin(),
        email: adminEmail,
        legacyEmails: LEGACY_ADMIN_EMAILS,
        companyName: process.env.ADMIN_SEED_COMPANY_NAME || 'VISITRACK Admin',
        password: process.env.ADMIN_SEED_PASSWORD || 'admin12345',
        phoneNumber: process.env.ADMIN_SEED_PHONE_NUMBER || '081234567890',
        address: process.env.ADMIN_SEED_ADDRESS || 'VISITRACK Headquarters',
        serviceId: process.env.ADMIN_SEED_SERVICE_ID || defaultAdminService?.duration || 0,
        userRole: process.env.ADMIN_SEED_ROLE || 'Admin',
        status: process.env.ADMIN_SEED_STATUS || 'Active'
    });
};

const ensureCompanyAccount = async (servicesByDuration) => {
    const companyEmail = process.env.COMPANY_SEED_EMAIL || 'company@visitrack.com';
    const defaultCompanyService = servicesByDuration.get(Number(process.env.COMPANY_SEED_SERVICE_ID || 30)) || servicesByDuration.get(30) || servicesByDuration.get(0);

    return ensureSeedUser({
        enabled: shouldSeedCompany(),
        email: companyEmail,
        companyName: process.env.COMPANY_SEED_COMPANY_NAME || 'VISITRACK Demo Company',
        password: process.env.COMPANY_SEED_PASSWORD || 'company12345',
        phoneNumber: process.env.COMPANY_SEED_PHONE_NUMBER || '081234567891',
        address: process.env.COMPANY_SEED_ADDRESS || 'VISITRACK Demo Office',
        serviceId: process.env.COMPANY_SEED_SERVICE_ID || defaultCompanyService?.duration || 30,
        userRole: process.env.COMPANY_SEED_ROLE || 'Company',
        status: process.env.COMPANY_SEED_STATUS || 'Active'
    });
};

const bootstrapDatabase = async () => {
    void [otpModel, employeeModel, visitorModel, trackingModel];

    await db.authenticate();
    await db.sync();
    await ensureBaseRoles();
    const servicesByDuration = await ensureServices();
    await ensureVisitStatuses();

    const adminUser = await ensureAdminAccount(servicesByDuration);
    const companyUser = await ensureCompanyAccount(servicesByDuration);

    return {
        adminUser,
        companyUser,
        services: Array.from(servicesByDuration.values())
    };
};

export default bootstrapDatabase;