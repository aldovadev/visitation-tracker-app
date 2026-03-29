import dotenv from 'dotenv';

import bootstrapDatabase from '../utils/bootstrapDatabase.js';

dotenv.config();

try {
    const seededData = await bootstrapDatabase();

    if (seededData.adminUser) {
        console.log(`Admin seed ready for ${seededData.adminUser.email}`);
    }

    if (seededData.companyUser) {
        console.log(`Company seed ready for ${seededData.companyUser.email}`);
    }

    if (!seededData.adminUser && !seededData.companyUser) {
        console.log('User seed skipped');
    }

    process.exit(0);
} catch (error) {
    console.error('Admin seed failed:', error);
    process.exit(1);
}