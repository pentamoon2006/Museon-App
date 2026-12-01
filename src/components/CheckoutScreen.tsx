import { useState, type FormEvent } from 'react';
import { CreditCard, Lock, QrCode, Smartphone, Building2 } from 'lucide-react';
import { PAYMENT_METHODS, type PaymentMethodId } from '../data/museums';
import { useBooking } from '../context/BookingContext';
import {
  formatIndonesianDate,
  formatRupiah,
  validateVisitorInfo,
} from '../utils/bookingLogic';

const PAYMENT_ICONS: Record<PaymentMethodId, typeof QrCode> = {
  qris: QrCode,
  va_bca: Building2,
  ewallet: Smartphone,
};

export function CheckoutScreen() {
  const {
    selectedMuseum,
    selectedDate,
    selectedSessionId,
    pricing,
    visitor,
    setVisitorField,
    paymentMethod,
    setPaymentMethod,
    completeBooking,
  } = useBooking();

  const [errors, setErrors] = useState<
    Partial<Record<'fullName' | 'email' | 'phone', string>>
  >({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const activeSession =
    selectedMuseum.sessions.find((s) => s.id === selectedSessionId) ??
    selectedMuseum.sessions[0];

  const handleFieldChange = (
    field: 'fullName' | 'email' | 'phone',
    value: string
  ) => {
    setVisitorField(field, value);
    if (submittedOnce) {
      const check = validateVisitorInfo({ ...visitor, [field]: value });
      setErrors(check.errors);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const validation = validateVisitorInfo(visitor);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    completeBooking();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
      <div className="mb-6 border-b border-[#E5DDD0] pb-5">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#9A3412]">
          Langkah 2 dari 3 · Data Pengunjung &amp; Pembayaran
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
          Konfirmasi Pemesanan — {selectedMuseum.name}
        </h2>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Visitor Form + Payment Method */}
        <div className="space-y-8 lg:col-span-7">
          <section
            aria-labelledby="heading-data-pengunjung"
            className="rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6"
          >
            <h3
              id="heading-data-pengunjung"
              className="font-display text-xl font-semibold text-[#1C1917]"
            >
              Data Pemesan Tiket
            </h3>
            <p className="mt-1 text-xs text-[#57534E]">
              E-tiket dan kode QR akan diterbitkan atas nama pengunjung di bawah ini.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="visitor-fullname"
                  className="block text-sm font-medium text-[#1C1917]"
                >
                  Nama Lengkap
                </label>
                <input
                  id="visitor-fullname"
                  name="fullName"
                  type="text"
                  required
                  value={visitor.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Contoh: Naufal Putra Pratama"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`mt-1.5 w-full rounded-xl border bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:bg-white focus:outline-2 focus:outline-offset-0 ${
                    errors.fullName
                      ? 'border-[#B91C1C] focus:outline-[#B91C1C]'
                      : 'border-[#D6CEBE] focus:outline-[#9A3412]'
                  }`}
                />
                {errors.fullName ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                    {errors.fullName}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="visitor-email"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="visitor-email"
                    name="email"
                    type="email"
                    required
                    value={visitor.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="nama@email.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:bg-white focus:outline-2 focus:outline-offset-0 ${
                      errors.email
                        ? 'border-[#B91C1C] focus:outline-[#B91C1C]'
                        : 'border-[#D6CEBE] focus:outline-[#9A3412]'
                    }`}
                  />
                  {errors.email ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="visitor-phone"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Nomor WhatsApp / Telepon
                  </label>
                  <input
                    id="visitor-phone"
                    name="phone"
                    type="tel"
                    required
                    value={visitor.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="081234567890"
                    aria-invalid={Boolean(errors.phone)}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:bg-white focus:outline-2 focus:outline-offset-0 ${
                      errors.phone
                        ? 'border-[#B91C1C] focus:outline-[#B91C1C]'
                        : 'border-[#D6CEBE] focus:outline-[#9A3412]'
                    }`}
                  />
                  {errors.phone ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          {/* Payment Method Selector */}
          <section
            aria-labelledby="heading-pembayaran"
            className="rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6"
          >
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
              <h3
                id="heading-pembayaran"
                className="font-display text-xl font-semibold text-[#1C1917]"
              >
                Metode Pembayaran
              </h3>
            </div>

            <div className="mt-4 space-y-2.5">
              {PAYMENT_METHODS.map((method) => {
                const Icon = PAYMENT_ICONS[method.id];
                const isSelected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#9A3412] bg-[#9A3412]/5 ring-1 ring-[#9A3412]'
                        : 'border-[#E5DDD0] bg-[#FBF9F5] hover:bg-[#F2EDE4]/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${
                          isSelected
                            ? 'border-[#9A3412] bg-[#9A3412] text-white'
                            : 'border-[#E5DDD0] bg-white text-[#57534E]'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="block text-sm font-semibold text-[#1C1917]">
                          {method.name}
                        </span>
                        <span className="block text-xs text-[#57534E]">
                          {method.subtitle}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`h-4 w-4 rounded-full border-2 ${
                        isSelected
                          ? 'border-[#9A3412] bg-[#9A3412] shadow-[inset_0_0_0_3px_#FFFFFF]'
                          : 'border-[#C8BFA8]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Order Breakdown & Pay CTA */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
              Detail Kunjungan
            </h3>

            <dl className="mt-4 space-y-2.5 border-t border-[#E5DDD0] pt-4 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#57534E]">Museum</dt>
                <dd className="font-semibold text-[#1C1917] text-right">
                  {selectedMuseum.name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#57534E]">Tanggal</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  {formatIndonesianDate(selectedDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#57534E]">Sesi</dt>
                <dd className="font-mono-tabular font-medium text-[#1C1917] text-right">
                  {activeSession.label} ({activeSession.timeRange})
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2 border-t border-[#E5DDD0] pt-4 text-sm">
              {pricing.items
                .filter((i) => i.quantity > 0)
                .map((item) => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <span className="text-[#57534E]">
                      {item.label} × {item.quantity}
                    </span>
                    <span className="font-mono-tabular font-medium text-[#1C1917]">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                ))}
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">Biaya Layanan</span>
                <span className="font-mono-tabular font-medium text-[#1C1917]">
                  {formatRupiah(pricing.serviceFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E5DDD0] pt-3">
                <span className="text-base font-semibold text-[#1C1917]">
                  Total Pembayaran
                </span>
                <span className="font-mono-tabular text-xl font-bold text-[#9A3412]">
                  {formatRupiah(pricing.totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Bayar Sekarang · {formatRupiah(pricing.totalPrice)}</span>
            </button>

            <p className="mt-3 text-center text-xs text-[#78716C]">
              E-Tiket resmi diterbitkan seketika dan tersimpan otomatis di menu Tiket Saya.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
