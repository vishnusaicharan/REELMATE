import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Megaphone,
  Check,
  QrCode,
  Copy,
  Upload,
  CheckCircle2,
  Calendar,
  MapPin,
  Minus,
  Plus,
  MessageSquare,
  AlertCircle,
  Package as PackageIcon,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatCurrency, generateUpiQrDataUrl } from '../utils/qrHelper';
import { BrandPromotion } from '../types';

const WORK_OPTIONS = [
  'Product Launch Reel',
  'Store / Showroom Walkthrough',
  'Unboxing & Hook Video',
  'Founder / Brand Story',
  'UGC Ad Cut (Performance)',
  'Paid Ad Usage Rights',
  'Script & Hook Assistance',
  'Raw 4K Footage Handover',
];

const BUDGET_PRESETS = [9999, 19999, 34999, 59999];

export const BrandPromotionModal: React.FC = () => {
  const {
    isBrandPromoModalOpen,
    closeBrandPromoModal,
    addBrandPromotion,
    paymentSettings,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Brand & Custom Work Scope
  const [brandName, setBrandName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [instagramOrWebsite, setInstagramOrWebsite] = useState('');
  const [campaignTitle, setCampaignTitle] = useState('');
  const [selectedWork, setSelectedWork] = useState<string[]>([
    'Product Launch Reel',
    'Raw 4K Footage Handover',
  ]);
  const [customWorkDescription, setCustomWorkDescription] = useState('');
  const [reelsCount, setReelsCount] = useState(3);
  const [shootLocation, setShootLocation] = useState('');
  const [remoteShipping, setRemoteShipping] = useState(false);
  const [preferredDate, setPreferredDate] = useState('');

  // Step 2: Customizable Payment & Checkout
  const [customPaymentAmount, setCustomPaymentAmount] = useState<number>(19999);
  const [paymentAction, setPaymentAction] = useState<'PAY_FULL_NOW' | 'QUOTE_REQUEST'>('PAY_FULL_NOW');
  const [transactionId, setTransactionId] = useState('');
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState('');
  const [dynamicQrUrl, setDynamicQrUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Step 3: Confirmation
  const [submittedPromo, setSubmittedPromo] = useState<BrandPromotion | null>(null);

  useEffect(() => {
    if (isBrandPromoModalOpen) {
      setStep(1);
      setErrorMsg('');
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 3);
      setPreferredDate(nextWeek.toISOString().split('T')[0]);
    }
  }, [isBrandPromoModalOpen]);

  useEffect(() => {
    if (
      isBrandPromoModalOpen &&
      paymentAction === 'PAY_FULL_NOW' &&
      paymentSettings.qrCodeType === 'dynamic' &&
      customPaymentAmount > 0
    ) {
      generateUpiQrDataUrl(
        paymentSettings.upiId,
        paymentSettings.payeeName,
        customPaymentAmount,
        `BrandPromo-${brandName || 'Custom'}`
      ).then((url) => setDynamicQrUrl(url));
    }
  }, [isBrandPromoModalOpen, paymentAction, paymentSettings, customPaymentAmount, brandName]);

  if (!isBrandPromoModalOpen) return null;

  const toggleWorkItem = (item: string) => {
    setSelectedWork((prev) =>
      prev.includes(item) ? prev.filter((w) => w !== item) : [...prev, item]
    );
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(paymentSettings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPaymentReceiptUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !contactName.trim() || !contactPhone.trim() || !campaignTitle.trim()) {
      setErrorMsg('Please enter brand name, contact person, phone number, and campaign title.');
      return;
    }
    if (!remoteShipping && !shootLocation.trim()) {
      setErrorMsg('Please enter the shoot location or enable remote product shipping.');
      return;
    }
    if (selectedWork.length === 0 && !customWorkDescription.trim()) {
      setErrorMsg('Select at least one work deliverable or describe your custom work.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPaymentAmount || customPaymentAmount <= 0) {
      setErrorMsg('Please enter a valid custom campaign payment amount.');
      return;
    }
    if (paymentAction === 'PAY_FULL_NOW' && !transactionId.trim()) {
      setErrorMsg('Please enter your UPI Reference Number / UTR or switch to Custom Quote Request.');
      return;
    }

    const created = addBrandPromotion({
      brandName: brandName.trim(),
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim(),
      instagramOrWebsite: instagramOrWebsite.trim(),
      campaignTitle: campaignTitle.trim(),
      selectedWork,
      customWorkDescription: customWorkDescription.trim(),
      reelsCount,
      shootLocation: remoteShipping ? 'Remote Product Shipping to Creator' : shootLocation.trim(),
      remoteShipping,
      preferredDate,
      customPaymentAmount: Number(customPaymentAmount),
      paymentAction,
      transactionId: paymentAction === 'PAY_FULL_NOW' ? transactionId.trim() : undefined,
      paymentReceiptUrl: paymentAction === 'PAY_FULL_NOW' && paymentReceiptUrl ? paymentReceiptUrl : undefined,
    });

    setSubmittedPromo(created);
    setStep(3);
    confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(paymentSettings.upiId)}&pn=${encodeURIComponent(paymentSettings.payeeName)}&am=${Number(customPaymentAmount || 0).toFixed(2)}&cu=INR&tn=${encodeURIComponent(`BrandPromo-${brandName || 'Reelmate'}`)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold">
              <Megaphone className="h-3.5 w-3.5" />
              <span>Brand Promotion · Custom Work &amp; Payment</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              {step === 1 && 'Customize Your Brand Campaign'}
              {step === 2 && 'Set Custom Budget & Full Payment'}
              {step === 3 && 'Brand Campaign Submitted!'}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeBrandPromoModal}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Bar */}
        {step < 3 && (
          <div className="flex items-center justify-between px-6 py-2.5 bg-zinc-950/40 border-b border-zinc-800/80 text-xs font-medium">
            <span className={step >= 1 ? 'text-amber-400 font-semibold' : 'text-zinc-500'}>
              1. Brand &amp; Custom Work
            </span>
            <span className="h-px flex-1 bg-zinc-800 mx-4" aria-hidden="true" />
            <span className={step >= 2 ? 'text-amber-400 font-semibold' : 'text-zinc-500'}>
              2. Custom Payment (Full / Quote)
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Custom Work Scope */}
        {step === 1 && (
          <form onSubmit={handleNextToPayment} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Brand / Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Velvet Roast Coffee"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Launch Reels"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  placeholder="team@yourbrand.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Instagram Handle / Website
                </label>
                <input
                  type="text"
                  placeholder="@yourbrand"
                  value={instagramOrWebsite}
                  onChange={(e) => setInstagramOrWebsite(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Selectable Work Deliverables */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-300">
                  Select Work &amp; Deliverables Needed
                </label>
                <span className="text-[11px] text-amber-400 tabular-nums">
                  {selectedWork.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WORK_OPTIONS.map((item) => {
                  const active = selectedWork.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleWorkItem(item)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400/15 border-amber-400 text-amber-200 font-semibold'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border shrink-0 ${
                          active
                            ? 'bg-amber-400 border-amber-400 text-zinc-950'
                            : 'border-zinc-700'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reels count & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-semibold text-white">Number of Reels</span>
                  <span className="text-[11px] text-zinc-500">Custom deliverable count</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setReelsCount((c) => Math.max(1, c - 1))}
                    className="h-8 w-8 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white hover:border-amber-400 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-amber-400 tabular-nums">
                    {reelsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReelsCount((c) => Math.min(25, c + 1))}
                    className="h-8 w-8 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white hover:border-amber-400 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-amber-400" />
                  <span>Target Shoot / Launch Date</span>
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Location or Remote shipping */}
            <div className="space-y-2.5">
              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remoteShipping}
                  onChange={(e) => setRemoteShipping(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                <PackageIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>Remote product shipping (we will ship products to the creator)</span>
              </label>

              {!remoteShipping && (
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Shoot venue / store / office city & address *"
                    value={shootLocation}
                    onChange={(e) => setShootLocation(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}
            </div>

            {/* Custom Work Brief */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Custom Work Brief &amp; Creative Requirements
              </label>
              <textarea
                rows={3}
                placeholder="Describe hooks, lighting style, script points, competitor references, deadlines, or custom deliverables..."
                value={customWorkDescription}
                onChange={(e) => setCustomWorkDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={closeBrandPromoModal}
                className="px-4 py-2.5 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                Continue to Custom Payment
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Customizable Payment Amount (Full Payment Only or Custom Quote) */}
        {step === 2 && (
          <form onSubmit={handleFinalSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
            {/* Custom Payment Amount Input */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
              <label className="block text-xs font-bold text-white">
                Custom Campaign Payment Amount ({paymentSettings.currencySymbol}) *
              </label>
              <p className="text-[11px] text-zinc-400">
                Enter your proposed budget or the exact agreed amount with Reelmate. Full payment is collected for confirmed shoots.
              </p>

              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-lg font-bold text-amber-400">
                  {paymentSettings.currencySymbol}
                </span>
                <input
                  type="number"
                  min={500}
                  step={100}
                  required
                  value={customPaymentAmount}
                  onChange={(e) => setCustomPaymentAmount(Number(e.target.value))}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-lg font-bold text-white tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {BUDGET_PRESETS.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setCustomPaymentAmount(amount)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                      customPaymentAmount === amount
                        ? 'bg-amber-400 text-zinc-950 border-amber-400'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-amber-400/60'
                    }`}
                  >
                    {formatCurrency(amount, paymentSettings.currencySymbol)}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Option: Full Payment Now or Custom Quote Approval */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentAction('PAY_FULL_NOW')}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  paymentAction === 'PAY_FULL_NOW'
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-bold text-amber-400">Pay 100% Full Amount Now</div>
                <div className="text-xs text-zinc-400 mt-1">
                  Scan UPI QR and lock your creator immediately
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentAction('QUOTE_REQUEST')}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  paymentAction === 'QUOTE_REQUEST'
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-bold text-white">Submit Quote for Approval</div>
                <div className="text-xs text-zinc-400 mt-1">
                  Finalize scope &amp; custom payment with admin first
                </div>
              </button>
            </div>

            {/* UPI QR block when paying full amount now */}
            {paymentAction === 'PAY_FULL_NOW' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center pt-1">
                <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white text-zinc-950 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 mb-2 flex items-center gap-1.5">
                    <QrCode className="h-4 w-4 text-zinc-900" />
                    <span>Scan to Pay Full Amount</span>
                  </div>
                  <div className="w-44 h-44 rounded-xl overflow-hidden border border-zinc-200 bg-white p-2 flex items-center justify-center">
                    {paymentSettings.qrCodeType === 'custom_image' && paymentSettings.customQrImageUrl ? (
                      <img
                        src={paymentSettings.customQrImageUrl}
                        alt="UPI QR Code"
                        className="w-full h-full object-contain"
                      />
                    ) : dynamicQrUrl ? (
                      <img
                        src={dynamicQrUrl}
                        alt="Dynamic UPI QR Code"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-zinc-400">Generating QR...</span>
                    )}
                  </div>
                  <p className="text-lg font-black text-zinc-950 mt-2 tabular-nums">
                    {formatCurrency(Number(customPaymentAmount || 0), paymentSettings.currencySymbol)}
                  </p>
                  <a
                    href={upiDeepLink}
                    className="mt-2 px-4 py-1.5 rounded-lg bg-zinc-950 text-white text-[11px] font-bold hover:bg-zinc-800 transition-colors"
                  >
                    Open UPI App on Mobile
                  </a>
                </div>

                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="text-[11px] text-zinc-500">UPI ID</div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="font-mono text-xs text-amber-400 truncate">
                        {paymentSettings.upiId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2 py-1 rounded bg-zinc-800 text-[11px] text-zinc-200 hover:text-white flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      UPI Reference / UTR Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="12-digit UTR or Transaction ID"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Payment Screenshot (Optional)
                    </label>
                    <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-dashed border-zinc-700 hover:border-amber-400 text-xs text-zinc-300 cursor-pointer">
                      <Upload className="h-4 w-4 text-amber-400" />
                      <span>{paymentReceiptUrl ? 'Screenshot Attached' : 'Upload Payment Proof'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
              >
                Back to Work Brief
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                {paymentAction === 'PAY_FULL_NOW'
                  ? 'Confirm Full Payment & Submit'
                  : 'Submit Custom Quote Request'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Confirmation */}
        {step === 3 && submittedPromo && (
          <div className="p-6 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h4 className="text-xl font-extrabold text-white">
                {submittedPromo.paymentAction === 'PAY_FULL_NOW'
                  ? 'Brand Campaign Booked!'
                  : 'Custom Quote Received!'}
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                Campaign Reference:{' '}
                <span className="font-mono text-amber-400 font-bold">{submittedPromo.id}</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-left text-xs space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500">Brand / Campaign</span>
                <span className="text-white font-semibold">
                  {submittedPromo.brandName} · {submittedPromo.campaignTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500">Deliverables</span>
                <span className="text-zinc-200">{submittedPromo.reelsCount} Custom Reels</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500">Custom Payment</span>
                <span className="text-amber-400 font-bold tabular-nums">
                  {formatCurrency(submittedPromo.customPaymentAmount, paymentSettings.currencySymbol)}
                  {' '}({submittedPromo.paymentAction === 'PAY_FULL_NOW' ? 'Full Payment' : 'Quote Request'})
                </span>
              </div>
              {submittedPromo.transactionId && (
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">UTR / Ref</span>
                  <span className="font-mono text-zinc-300">{submittedPromo.transactionId}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={`https://wa.me/${paymentSettings.supportPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `Hi Reelmate! Brand Promotion Request ${submittedPromo.id}\nBrand: ${submittedPromo.brandName}\nCampaign: ${submittedPromo.campaignTitle}\nReels: ${submittedPromo.reelsCount}\nWork: ${submittedPromo.selectedWork.join(', ')}\nBudget: ${formatCurrency(submittedPromo.customPaymentAmount, paymentSettings.currencySymbol)} (${submittedPromo.paymentAction === 'PAY_FULL_NOW' ? `Full Payment UTR: ${submittedPromo.transactionId}` : 'Custom Quote'})`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Send Brief on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={closeBrandPromoModal}
                className="py-3 px-6 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
