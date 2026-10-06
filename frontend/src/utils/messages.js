const translations = [
  ['Email is already registered', 'Bu e-poçt artıq qeydiyyatdan keçib'],
  ['Invalid email or password', 'E-poçt və ya şifrə yanlışdır'],
  ['Please verify your email before logging in', 'Daxil olmamışdan əvvəl e-poçtunuzu təsdiqləyin'],
  ['Current password is required to change email or password', 'E-poçtu və ya şifrəni dəyişmək üçün hazırkı şifrə tələb olunur'],
  ['Current password is incorrect', 'Hazırkı şifrə yanlışdır'],
  ['Invalid or expired verification token.', 'Təsdiq kodu yanlışdır və ya vaxtı keçib'],
  ['Invalid or expired token', 'Sessiya kodu yanlışdır və ya vaxtı keçib'],
  ['Authentication required', 'Davam etmək üçün daxil olun'],
  ['Access denied', 'Girişə icazə verilmir'],
  ['Validation failed', 'Məlumatlar düzgün doldurulmayıb'],
  ['User not found', 'İstifadəçi tapılmadı'],
  ['Book not found', 'Kitab tapılmadı'],
  ['Order not found', 'Sifariş tapılmadı'],
  ['One or more books were not found', 'Bir və ya daha çox kitab tapılmadı'],
  ['A record with this isbn already exists', 'Bu ISBN nömrəsi ilə kitab artıq mövcuddur. Fərqli ISBN daxil edin.'],
  ['Insufficient stock', 'Bu kitabdan kifayət qədər stok yoxdur.'],
  ['Stock changed while creating the order', 'Sifariş yaradılarkən stok dəyişdi. Zəhmət olmasa yenidən cəhd edin.'],
];

export function translateMessage(message, fallback = 'Əməliyyat mümkün olmadı.') {
  if (!message) return fallback;
  const translation = translations.find(([source]) => message.toLowerCase().includes(source.toLowerCase()));
  return translation ? translation[1] : message;
}

export const orderStatusLabels = {
  pending: 'Gözləyir',
  confirmed: 'Təsdiqlənib',
  processing: 'Hazırlanır',
  shipped: 'Göndərilib',
  delivered: 'Çatdırılıb',
  cancelled: 'Ləğv edilib',
};
