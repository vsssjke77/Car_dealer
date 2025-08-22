const cron = require('node-cron');
const { Reserve } = require('../models/models'); // путь до модели, поправь если иначе
const { Op } = require('sequelize');

function startExpireReservesJob() {
  cron.schedule('0 30 * * * *', async () => { // каждый час
    try {
      const now = new Date();
      const [updatedCount] = await Reserve.update(
        { status: 'expired' },
        {
          where: {
            end_date: { [Op.lt]: now },
            status: 'booked'
          }
        }
      );
      if (updatedCount > 0) {
        console.log(`Автоматически обновлено ${updatedCount} записей (expired).`);
      }
    } catch (error) {
      console.error('Ошибка при выполнении expireReservesJob:', error);
    }
  });
}

module.exports = startExpireReservesJob;
