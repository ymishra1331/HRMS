import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';

config(); // this one here it loades the env file 

const prisma  = new PrismaClient();

async function main() {
    const email = process.env.ADMIN_EMAIL!;
    const password = process.env.ADMIN_PASSWORD!;
    const firstName = process.env.ADMIN_FIRST_NAME || "Admin";
    const lastName = process.env.ADMIN_LASRT_NAME ||  null
    
    const hashedPassword = await bcrypt.hash(password,10);

    await prisma.user.upsert({
        where:{email},

        update:{
            password:hashedPassword,
            firstName,
            lastName,
            role: Role.ADMIN,
        },

        create:{
            email,
            password:hashedPassword,
            firstName,
            lastName,
            role: Role.ADMIN,
        }
    })
    console.log("Admin User Is Ready (created or updated)")
}
main().catch((err)=>{
    console.error('Seeding Failed',err);
    process.exit(1);
}).finally(async() => {
    await prisma.$disconnect();
})
// after that addd "prisma": {"seed": "ts-node prisma/seed.ts"} to package.json