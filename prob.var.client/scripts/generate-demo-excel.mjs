/**
 * Собирает многостраничный Excel с демо-данными для диплома / импорта / отчёта.
 * Запуск: npm run generate-demo-excel
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx/xlsx.mjs';
import * as data from './demo-excel-data.mjs';

XLSX.set_fs(fs);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'maintenance');
const outFile = path.join(outDir, 'delta-demo-database.xlsx');

const SHEETS = [
  ['Legend', data.legend],
  ['products', data.products],
  ['promotions', data.promotions],
  ['blogPosts', data.blogPosts],
  ['teamMembers', data.teamMembers],
  ['certificates', data.certificates],
  ['careers', data.careers],
  ['partnerships', data.partnerships],
  ['contests', data.contests],
  ['achievements', data.achievements],
  ['rewards', data.rewards],
  ['ugcPosts', data.ugcPosts],
  ['couriers', data.couriers],
  ['users', data.users],
  ['userProgress', data.userProgress],
  ['userAchievements', data.userAchievements],
  ['orders', data.orders],
  ['orderItems', data.orderItems],
  ['deliveryTracking', data.deliveryTracking],
  ['deliveryEvents', data.deliveryEvents],
];

function safeSheetName(name) {
  return String(name).replace(/[:\\/?*[\]]/g, '_').slice(0, 31);
}

fs.mkdirSync(outDir, { recursive: true });

const wb = XLSX.utils.book_new();

for (const [name, rows] of SHEETS) {
  if (!rows?.length) continue;
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{ wch: 18 }, { wch: 36 }, { wch: 14 }, { wch: 14 }, { wch: 52 }];
  XLSX.utils.book_append_sheet(wb, ws, safeSheetName(name));
}

XLSX.writeFile(wb, outFile);
console.log(`Готово: ${outFile}`);
console.log(`Листов: ${wb.SheetNames.length}. Откройте файл в Excel и при необходимости «Сохранить как».`);
