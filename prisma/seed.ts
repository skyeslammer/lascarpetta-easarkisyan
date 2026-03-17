import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

dotenv.config();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Начинаем заполнение БД тестовыми данными...')

  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.dish.deleteMany()
  await prisma.user.deleteMany()

  const margherita = await prisma.dish.create({
    data: {
      name: 'Пицца «Маргарита»',
      description: 'Томатный соус, моцарелла, базилик, оливковое масло',
      image: '/static/margherita.jpg',
      category: 'Пицца',
      price: 730
    }
  })

  const caesar = await prisma.dish.create({
    data: {
      name: 'Пицца «Цезарь»',
      description: 'Соус цезарь, курица, пармезан, салат айсберг, помидоры черри',
      image: '/static/caesar.jpg',
      category: 'Пицца',
      price: 910
    }
  })

  const salami = await prisma.dish.create({
    data: {
      name: 'Пицца «Салями Пиканте»',
      description: 'Томатный соус, моцарелла, салями пиканте, перец чили',
      image: '/static/salami.jpg',
      category: 'Пицца',
      price: 910
    }
  })

  const diavola = await prisma.dish.create({
    data: {
      name: 'Пицца «Дьябола»',
      description: 'Томатный соус, моцарелла, острая пепперони, халапеньо, перец чили',
      image: '/static/diavola.jpg',
      category: 'Пицца',
      price: 910
    }
  })

  const quatroFormaggi = await prisma.dish.create({
    data: {
      name: 'Пицца «Четыре сыра»',
      description: 'Сливочный соус, моцарелла, пармезан, горгонзола, фетакса',
      image: '/static/quatro-formaggi.jpg',
      category: 'Пицца',
      price: 1050
    }
  })

  const pearGorgonzola = await prisma.dish.create({
    data: {
      name: 'Пицца «Груша-горгонзола»',
      description: 'Сливочный соус, моцарелла, горгонзола, груша, грецкий орех, руккола',
      image: '/static/pear-gorgonsola.jpg',
      category: 'Пицца',
      price: 1030
    }
  })

  const fourSeasons = await prisma.dish.create({
    data: {
      name: 'Пицца «Четыре сезона»',
      description: 'Томатный соус, моцарелла, артишоки, ветчина, грибы, оливки',
      image: '/static/four-seasons.jpg',
      category: 'Пицца',
      price: 1050
    }
  })

  const vegeterian = await prisma.dish.create({
    data: {
      name: 'Пицца «Вегетарианская»',
      description: 'Томатный соус, моцарелла, болгарский перец, шампиньоны, красный лук, маслины',
      image: '/static/vegeterian.jpg',
      category: 'Пицца',
      price: 830
    }
  })

  const hamMushroom = await prisma.dish.create({
    data: {
      name: 'Пицца с ветчиной и грибами',
      description: 'Томатный соус, моцарелла, ветчина, шампиньоны, маслины',
      image: '/static/ham-mushroom.jpg',
      category: 'Пицца',
      price: 910
    }
  })

  console.log('Создано блюд:', await prisma.dish.count())

  console.log('БД успешно заполнена!')
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при заполнении БД:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  })