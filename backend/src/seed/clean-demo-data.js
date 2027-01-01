// Dọn dữ liệu thử trong MongoDB, thay bằng dữ liệu tiếng Việt tự nhiên.
// Không xóa bản ghi nào: chỉ đổi tên, mã, giá, ngân sách, nên các liên kết vẫn giữ nguyên.
// Xem trước (không ghi):  node src/seed/clean-demo-data.js
// Ghi thay đổi:           node src/seed/clean-demo-data.js --apply
require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Property = require('../models/Property');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

const APPLY = process.argv.includes('--apply');
const THU = /thử|postman|test/i;

const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ'];
const DEM = ['Văn', 'Thị', 'Minh', 'Đức', 'Quốc', 'Thanh', 'Ngọc'];
const TEN = ['An', 'Bình', 'Hà', 'Long', 'Mai', 'Nam', 'Hương', 'Tuấn', 'Linh', 'Hải', 'Trang', 'Khánh', 'Phúc', 'Yến'];
const tenNguoi = (i) => `${HO[i % HO.length]} ${DEM[(i * 3) % DEM.length]} ${TEN[(i * 5) % TEN.length]}`;

const NGAN_SACH_TY = [[3.5, 5.2], [5.5, 8], [8, 12], [10, 15], [12, 18], [15, 22], [18, 28]];
const GIA_TY = [4.2, 6.8, 9.5, 12.4, 15.6, 19.8, 24.5];
const TIEU_DE = [
  'Căn hộ 2 phòng ngủ, view hồ',
  'Nhà phố 3 tầng, hẻm ô tô',
  'Biệt thự sân vườn, khu yên tĩnh',
  'Căn hộ tầng cao, nội thất cơ bản',
  'Nhà phố mặt tiền kinh doanh',
];
const GHI_CHU = 'Khách quan tâm, cần xem lại giá và hẹn gặp lần hai.';

const ty = (x) => Math.round(x * 1e9);

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('Thiếu MONGODB_URI');
  await mongoose.connect(process.env.MONGODB_URI);
  const { host, name } = mongoose.connection;
  console.log(`Đang kết nối: ${host} / ${name}`);
  if (/127\.0\.0\.1|localhost/.test(host)) {
    console.log('CẢNH BÁO: đây là MongoDB trên máy, không phải Atlas. Dữ liệu trên Render nằm ở Atlas.');
  }
  console.log(APPLY ? '== CHẾ ĐỘ GHI ==' : '== XEM TRƯỚC: chưa ghi gì. Thêm --apply để ghi ==');

  // 1. Môi giới thử: chỉ đổi tên, giữ email để tài khoản test vẫn đăng nhập được
  const moiGioi = await User.find({ role: 'agent', name: THU }).lean();
  console.log(`\nMôi giới thử: ${moiGioi.length}`);
  for (let i = 0; i < moiGioi.length; i++) {
    const ten = tenNguoi(i + 40);
    console.log(`  ${moiGioi[i].name} -> ${ten}`);
    if (APPLY) await User.updateOne({ _id: moiGioi[i]._id }, { $set: { name: ten } });
  }

  // 2. Khách: tên thử, hoặc ngân sách phi lý (trên 1.000 tỷ)
  const khach = await Customer.find({
    deleted: { $ne: true },
    $or: [{ name: THU }, { budgetMin: { $gt: 1e12 } }, { budgetMax: { $gt: 1e12 } }],
  }).lean();
  console.log(`\nKhách cần sửa: ${khach.length}`);
  for (let i = 0; i < khach.length; i++) {
    const k = khach[i];
    const [min, max] = NGAN_SACH_TY[i % NGAN_SACH_TY.length];
    const capNhat = { budgetMin: ty(min), budgetMax: ty(max) };
    if (THU.test(k.name)) capNhat.name = tenNguoi(i);
    console.log(`  ${k.name} -> ${capNhat.name || k.name} | ${min}-${max} tỷ`);
    if (APPLY) await Customer.updateOne({ _id: k._id }, { $set: capNhat });
  }

  // 3. Bất động sản thử: tiêu đề, mã, khu vực, giá
  const taiSan = await Property.find({ $or: [{ title: THU }, { code: THU }, { district: THU }] }).lean();
  const maDaCo = new Set((await Property.find({}, 'code').lean()).map((p) => p.code));
  let so = 9;
  const maTiepTheo = () => {
    let ma;
    do {
      ma = `BDS-${String(so).padStart(3, '0')}`;
      so++;
    } while (maDaCo.has(ma));
    maDaCo.add(ma);
    return ma;
  };
  console.log(`\nBất động sản cần sửa: ${taiSan.length}`);
  for (let i = 0; i < taiSan.length; i++) {
    const p = taiSan[i];
    const ma = THU.test(p.code) ? maTiepTheo() : p.code;
    const tieuDe = TIEU_DE[i % TIEU_DE.length];
    console.log(`  ${p.code} | ${p.title} -> ${ma} | ${tieuDe}`);
    if (APPLY) {
      await Property.updateOne(
        { _id: p._id },
        {
          $set: {
            code: ma,
            title: tieuDe,
            district: 'Khu đô thị mới',
            price: ty(GIA_TY[i % GIA_TY.length]),
          },
        }
      );
    }
  }

  // 4. Phản hồi có chữ thử hoặc Postman
  const phanHoiLoc = { $or: [{ comment: THU }, { nextStep: THU }] };
  const soPhanHoi = await Feedback.countDocuments(phanHoiLoc);
  console.log(`\nPhản hồi cần sửa: ${soPhanHoi}`);
  if (APPLY && soPhanHoi > 0) {
    await Feedback.updateMany(phanHoiLoc, { $set: { comment: GHI_CHU, nextStep: 'Gọi lại sau 2 ngày.' } });
  }

  await mongoose.disconnect();
  console.log(APPLY ? '\nXong: đã ghi thay đổi.' : '\nXong: đây là xem trước, chưa ghi gì.');
}

main().catch((err) => {
  console.error('Lỗi:', err.message);
  process.exit(1);
});