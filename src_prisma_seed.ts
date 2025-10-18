import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const subjects = [
  "Matematika",
  "Fizika",
  "Kimyo",
  "Biologiya",
  "Informatika",
  "Tarix",
  "Geografiya",
  "Adabiyot",
  "Ingliz tili",
  "Rus tili",
  "Falsafa",
  "Iqtisodiyot",
  "Huquq",
  "Menejment",
  "Psixologiya",
  "San'at",
  "Kimyo sanoati",
  "Elektronika",
  "Geometriya",
  "Statistika"
];

async function main() {
  console.log("Seeding...");
  await prisma.testResult.deleteMany();
  await prisma.choice.deleteMany();
  await prisma.question.deleteMany();
  await prisma.test.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  const passHash = await bcrypt.hash("admin123", 10);
  await prisma.user.create({
    data: { email: "admin@example.com", password: passHash, name: "Admin", role: "ADMIN" }
  });

  for (const s of subjects) {
    const subj = await prisma.subject.create({ data: { name: s } });
    // create 2 tests per subject
    for (let i = 1; i <= 2; i++) {
      const t = await prisma.test.create({
        data: {
          title: `${s} - Test ${i}`,
          description: `${s} uchun amaliy test ${i}`,
          subjectId: subj.id,
          durationMin: 30,
          published: true
        }
      });
      // add 5 questions each
      for (let qn = 1; qn <= 5; qn++) {
        const question = await prisma.question.create({
          data: {
            text: `Savol ${qn} (${s})`,
            type: qn % 3 === 0 ? "OPEN" : (qn % 2 === 0 ? "MULTI_CHOICE" : "SINGLE_CHOICE"),
            testId: t.id,
            points: 1
          }
        });
        // choices only for choice questions
        if (question.type !== "OPEN") {
          const correctIndex = 1; // simple: second choice correct
          for (let c = 0; c < 4; c++) {
            await prisma.choice.create({
              data: {
                text: `Javob ${c + 1}`,
                isCorrect: c === correctIndex,
                questionId: question.id
              }
            });
          }
        }
      }
    }
  }

  console.log("Seeding finished.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });