import { PrismaClient, UserRole } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as pg from 'pg';
import 'dotenv/config';

let connectionString = process.env.DATABASE_URL;
if (connectionString && connectionString.includes('@localhost')) {
  connectionString = connectionString.replace('@localhost', '@127.0.0.1');
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  // 1. Create Units
  const unit1 = await prisma.unit.upsert({
    where: { code: '1AP-BN-NCC' },
    update: {},
    create: {
      code: '1AP-BN-NCC',
      name: '1 Andhra Pradesh Battalion NCC',
      battalion: '1 AP Bn',
      location: 'Visakhapatnam',
    },
  });

  const unit2 = await prisma.unit.upsert({
    where: { code: '2AP-BN-NCC' },
    update: {},
    create: {
      code: '2AP-BN-NCC',
      name: '2 Andhra Pradesh Battalion NCC',
      battalion: '2 AP Bn',
      location: 'Vijayawada',
    },
  });

  const unit3 = await prisma.unit.upsert({
    where: { code: '35AP-BN-NCC' },
    update: {},
    create: {
      code: '35AP-BN-NCC',
      name: '35 Andhra Pradesh Battalion NCC',
      battalion: '35 AP Bn',
      location: 'Madanapalle',
    },
  });

  // 2. Create Colleges
  await prisma.college.upsert({
    where: { code: 'AU-VSP' },
    update: {},
    create: {
      code: 'AU-VSP',
      name: 'Andhra University',
      unitId: unit1.id,
    },
  });

  await prisma.college.upsert({
    where: { code: 'GVP-VSP' },
    update: {},
    create: {
      code: 'GVP-VSP',
      name: 'Gayatri Vidya Parishad',
      unitId: unit1.id,
    },
  });

  await prisma.college.upsert({
    where: { code: 'MITS-MDN' },
    update: {},
    create: {
      code: 'MITS-MDN',
      name: 'MITS Deemed to be University',
      unitId: unit3.id,
    },
  });

  // 3. Seed Handbook
  const handbookData = [
    {
      title: 'About NCC',
      icon: 'Shield',
      content: [
        {
          title: 'What is NCC?',
          text: 'The National Cadet Corps (NCC) is the youth wing of the Indian Armed Forces. It is a voluntary organization that recruits cadets from high schools, colleges, and universities across India.\n\n**Establishment:** April 16, 1948\n**Motto:** Unity and Discipline (एकता और अनुशासन)\n**Headquarters:** New Delhi\n\n**Key Objectives:**\n• Develop character, comradeship, discipline, and secular outlook\n• Create a pool of organized, trained, and motivated youth\n• Provide leadership in all walks of life\n• Serve the nation during emergencies\n\nNCC has three wings: Army Wing, Navy Wing, and Air Wing.',
        },
        {
          title: 'NCC Song & Pledge',
          text: '**NCC Song:** "Hum Sab Bhartiya Hain"\nThe song emphasizes national unity, patriotism, and the spirit of service.\n\n**NCC Pledge (Pratigya):**\n"We the cadets of the National Cadet Corps, do solemnly pledge that we shall always uphold the unity of India. We resolve to be disciplined and responsible citizens of our nation. We shall undertake positive community service in the spirit of selflessness and concern for our fellow beings."\n\n**NCC Flag Colors:**\n• Red - Army\n• Dark Blue - Navy\n• Light Blue - Air Force',
        }
      ],
    },
    {
      title: 'Ranks & Structure',
      icon: 'Award',
      content: [
        {
          title: 'Cadet Ranks (Senior Division)',
          text: '**College Level Ranks:**\n1. **Cadet** - Basic rank for all new cadets\n2. **Lance Corporal (L/Cpl)** - First promotion\n3. **Corporal (Cpl)** - Intermediate rank\n4. **Sergeant (Sgt)** - Senior cadet\n5. **Under Officer (U/O)** - Highest cadet rank\n\n**Under Officer Types:**\n• JUO (Junior Under Officer)\n• SUO (Senior Under Officer)\n• CUO (Company Under Officer)\n\n**Promotions are based on:**\n• Attendance and participation\n• Performance in camps\n• Leadership qualities\n• Certificate examinations\n• Overall conduct',
        }
      ],
    }
  ];

  for (const [index, section] of handbookData.entries()) {
    const s = await prisma.handbookSection.create({
      data: {
        title: section.title,
        icon: section.icon,
        order: index,
      }
    });

    for (const [cIndex, content] of section.content.entries()) {
      await prisma.handbookContent.create({
        data: {
          sectionId: s.id,
          title: content.title,
          text: content.text,
          order: cIndex,
        }
      });
    }
  }

  // 4. Seed Knowledge Base
  const kbData = [
    {
      category: 'General NCC Information',
      topic: 'What is NCC?',
      content: 'The National Cadet Corps (NCC) is the youth wing of the Indian Armed Forces. It is a voluntary organization that recruits cadets from high schools, colleges, and universities across India.',
      keywords: ['ncc', 'what is', 'about', 'introduction'],
    },
    {
        category: 'Ranks & Structure',
        topic: 'NCC Cadet Ranks',
        content: 'NCC Cadet Ranks (Senior Division - College): 1. Cadet, 2. Lance Corporal, 3. Corporal, 4. Sergeant, 5. Under Officer',
        keywords: ['ranks', 'cadet', 'promotion'],
    }
  ];

  for (const entry of kbData) {
    await prisma.knowledgeEntry.create({
      data: entry
    });
  }

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
