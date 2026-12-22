import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  PanelLeft,
  PanelRight,
  Upload,
  X,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CORNER_PRESETS,
  type CanvasTab,
  type ChronaSettings,
  FONTS,
  GRADIENTS,
  PRESETS,
  TINTS,
  decodeLookCode,
  encodeLookCode,
  getActiveSurfacePreset,
  getCornerPresetFromRadius,
  rgba,
} from '../lib/chronaTheme';

interface StudioPanelProps {
  settings: ChronaSettings;
  isDark: boolean;
  onUpdate: (patch: Partial<ChronaSettings>) => void;
  onResetAll: () => void;
  onJumpToday: () => void;
  onClose: () => void;
}

type TopTab = 'look' | 'layout';
type AccordionId = 'canvas' | 'cards' | 'theme' | 'share' | 'hours' | 'grid' | 'focus' | '';

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a PNG, JPG, or WebP image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process this image in your browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('That image file could not be loaded.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read that file.'));
    reader.readAsDataURL(file);
  });
}

export const StudioPanel: React.FC<StudioPanelProps> = ({
  settings,
  isDark,
  onUpdate,
  onResetAll,
  onJumpToday,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TopTab>('look');
  const [openSection, setOpenSection] = useState<AccordionId>('cards');
  const [importDraft, setImportDraft] = useState('');
  const [shareStatus, setShareStatus] = useState<{ text: string; isError: boolean } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const presetStripRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const accent = settings.accentColor || '#0F766E';
  const activeCorner = getCornerPresetFromRadius(settings.cornerRadius);
  const activeSurface = getActiveSurfacePreset(settings);
  const activeTintName = TINTS.find((t) => t.id === settings.tintId)?.name ?? 'Clean White';

  const lookCode = encodeLookCode(settings);

  const surfaceCls = isDark
    ? 'bg-slate-900 text-slate-100 border-slate-800'
    : 'bg-white text-slate-900 border-slate-200';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const tabWrapCls = isDark ? 'bg-slate-800' : 'bg-slate-100';
  const tabActiveCls = isDark ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-900 shadow-sm';
  const tabInactiveCls = isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900';
  const accCardCls = isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white';
  const btnOutlineCls = isDark
    ? 'border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-800'
    : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(lookCode);
      setCopied(true);
      setShareStatus({ text: 'Look Code copied to clipboard.', isError: false });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareStatus({ text: 'Select the code box above and press Ctrl/Cmd+C.', isError: true });
    }
  };

  const handleApplyCode = () => {
    const result = decodeLookCode(importDraft);
    if (!result.ok) {
      setShareStatus({ text: result.error, isError: true });
      return;
    }
    onUpdate({ ...result.settings, enabled: true });
    setImportDraft('');
    setShareStatus({ text: 'Applied full Look Code.', isError: false });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setPhotoError(null);
      onUpdate({ canvasTab: 'photos', photoDataUrl: dataUrl, enabled: true });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const renderToggle = (label: string, checked: boolean, onToggle: (next: boolean) => void) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-[13px] font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onToggle(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}
        style={checked ? { backgroundColor: accent } : undefined}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  const renderSlider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    display: string,
    onChange: (next: number) => void
  ) => (
    <div className="pt-2.5">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className={`font-mono tabular-nums font-medium ${mutedText}`}>{display}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="chrona-range w-full"
        style={{ ['--range-accent' as string]: accent }}
      />
    </div>
  );

  const renderAccordion = (
    id: AccordionId,
    title: string,
    summary: string,
    children: React.ReactNode
  ) => {
    const isOpen = openSection === id;
    return (
      <section className={`rounded-xl border overflow-hidden ${accCardCls}`}>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setOpenSection(isOpen ? '' : id)}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
        >
          <span className="text-[13.5px] font-semibold tracking-tight">{title}</span>
          <span className="flex items-center gap-2 shrink-0">
            <span className={`text-xs ${mutedText}`}>{summary}</span>
            {isOpen ? (
              <ChevronUp className={`h-4 w-4 ${mutedText}`} />
            ) : (
              <ChevronDown className={`h-4 w-4 ${mutedText}`} />
            )}
          </span>
        </button>
        {isOpen && (
          <div className={`border-t px-3.5 pb-3.5 pt-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            {children}
          </div>
        )}
      </section>
    );
  };

  return (
    <aside
      aria-label="Chrona Studio"
      className={`flex h-full w-full sm:w-[348px] shrink-0 flex-col border-l shadow-xl sm:shadow-none ${
        settings.panelDock === 'left' ? 'sm:border-l-0 sm:border-r' : ''
      } ${surfaceCls}`}
    >
      {/* Header */}
      <div className={`flex shrink-0 items-center justify-between px-4 py-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          >
            C
          </span>
          <span className="text-[15px] font-bold tracking-tight">Chrona Studio</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onUpdate({ panelDock: settings.panelDock === 'right' ? 'left' : 'right' })}
            aria-label={settings.panelDock === 'right' ? 'Dock panel left' : 'Dock panel right'}
            title={settings.panelDock === 'right' ? 'Dock left' : 'Dock right'}
            className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {settings.panelDock === 'right' ? <PanelLeft className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chrona Studio"
            title="Close (Alt+S)"
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Primary Tabs */}
      <div className={`mx-4 mt-3 mb-2 grid shrink-0 grid-cols-2 gap-1 rounded-xl p-1 ${tabWrapCls}`} role="tablist" aria-label="Studio sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'look'}
          onClick={() => {
            setActiveTab('look');
            setOpenSection('cards');
          }}
          className={`rounded-lg py-2 text-[13px] font-semibold transition-all ${
            activeTab === 'look' ? tabActiveCls : tabInactiveCls
          }`}
        >
          Look
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'layout'}
          onClick={() => {
            setActiveTab('layout');
            setOpenSection('hours');
          }}
          className={`rounded-lg py-2 text-[13px] font-semibold transition-all ${
            activeTab === 'layout' ? tabActiveCls : tabInactiveCls
          }`}
        >
          Layout
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 pt-1 space-y-2.5 chrona-scroll">
        {activeTab === 'look' ? (
          <>
            {/* Starter Looks Strip */}
            <div className="pb-1">
              <div className="mb-2 flex items-center justify-between">
                <span className={`text-xs font-semibold ${mutedText}`}>Starter looks</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Scroll presets left"
                    onClick={() => presetStripRef.current?.scrollBy({ left: -160, behavior: 'smooth' })}
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${btnOutlineCls}`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Scroll presets right"
                    onClick={() => presetStripRef.current?.scrollBy({ left: 160, behavior: 'smooth' })}
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${btnOutlineCls}`}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div ref={presetStripRef} className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {PRESETS.map((preset) => {
                  const active = settings.activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ ...preset.patch, activePresetId: preset.id, enabled: true })}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${btnOutlineCls}`}
                      style={
                        active
                          ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` }
                          : undefined
                      }
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border-2"
                        style={{ backgroundColor: preset.dot, borderColor: preset.ring }}
                        aria-hidden="true"
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Canvas Accordion */}
            {renderAccordion(
              'canvas',
              'Canvas',
              settings.canvasTab === 'tints'
                ? activeTintName
                : settings.canvasTab === 'photos'
                ? 'Photo'
                : settings.canvasTab === 'custom'
                ? 'Custom'
                : 'Gradient',
              <>
                <div className={`mt-1 mb-3 grid grid-cols-4 gap-1 rounded-lg p-1 ${tabWrapCls}`} role="tablist" aria-label="Canvas type">
                  {([
                    ['tints', 'Tints'],
                    ['gradients', 'Gradients'],
                    ['photos', 'Photo'],
                    ['custom', 'Custom'],
                  ] as Array<[CanvasTab, string]>).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={settings.canvasTab === id}
                      onClick={() => onUpdate({ canvasTab: id, enabled: true })}
                      className={`rounded-md py-1.5 text-[11.5px] font-semibold transition-all whitespace-nowrap ${
                        settings.canvasTab === id ? tabActiveCls : tabInactiveCls
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {settings.canvasTab === 'tints' && (
                  <>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {TINTS.map((t) => {
                        const active = settings.tintId === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() =>
                              onUpdate({
                                tintId: t.id,
                                canvasTab: 'tints',
                                appearanceMode: 'light',
                                activePresetId: '',
                                enabled: true,
                              })
                            }
                            className="flex h-14 items-end rounded-lg border p-2 text-left text-[11px] font-semibold text-slate-900 transition-all"
                            style={{
                              backgroundColor: t.bg,
                              borderColor: active ? accent : '#CBD5E1',
                              boxShadow: active ? `0 0 0 1px ${accent}` : undefined,
                            }}
                          >
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                    {renderSlider(
                      'Tint richness',
                      settings.tintRichness,
                      15,
                      100,
                      5,
                      `${settings.tintRichness}%`,
                      (val) => onUpdate({ tintRichness: val })
                    )}
                  </>
                )}

                {settings.canvasTab === 'gradients' && (
                  <>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {GRADIENTS.map((g) => {
                        const active = settings.gradientId === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() =>
                              onUpdate({
                                gradientId: g.id,
                                canvasTab: 'gradients',
                                appearanceMode: g.dark ? 'dark' : 'light',
                                activePresetId: '',
                                enabled: true,
                              })
                            }
                            className={`flex h-14 items-end rounded-lg border p-2 text-left text-[11px] font-semibold transition-all ${
                              g.dark ? 'text-white' : 'text-slate-900'
                            }`}
                            style={{
                              backgroundImage: `linear-gradient(135deg, ${g.stops.join(', ')})`,
                              borderColor: active ? accent : '#CBD5E1',
                              boxShadow: active ? `0 0 0 1px ${accent}` : undefined,
                            }}
                          >
                            {g.name}
                          </button>
                        );
                      })}
                    </div>
                    {renderSlider(
                      'Angle',
                      settings.gradientAngle,
                      0,
                      360,
                      5,
                      `${settings.gradientAngle}°`,
                      (val) => onUpdate({ gradientAngle: val })
                    )}
                  </>
                )}

                {settings.canvasTab === 'photos' && (
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                      aria-label="Upload background photo"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{settings.photoDataUrl ? 'Replace background photo' : 'Upload background photo'}</span>
                    </button>
                    {photoError && (
                      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                        {photoError}
                      </p>
                    )}
                    {settings.photoDataUrl && (
                      <>
                        {renderSlider('Brightness', settings.photoBrightness, 50, 140, 2, `${settings.photoBrightness}%`, (val) => onUpdate({ photoBrightness: val }))}
                        {renderSlider('Blur', settings.photoBlur, 0, 16, 1, `${settings.photoBlur}px`, (val) => onUpdate({ photoBlur: val }))}
                        {renderSlider('Readability overlay', Math.round(settings.photoOverlayOpacity * 100), 0, 80, 5, `${Math.round(settings.photoOverlayOpacity * 100)}%`, (val) => onUpdate({ photoOverlayOpacity: val / 100 }))}
                        <button
                          type="button"
                          onClick={() => onUpdate({ photoDataUrl: '', canvasTab: 'tints' })}
                          className={`mt-1 w-full rounded-lg border py-1.5 text-xs font-semibold transition-colors ${btnOutlineCls}`}
                        >
                          Remove photo
                        </button>
                      </>
                    )}
                    <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                      Photos are resized locally in your browser and never uploaded anywhere.
                    </p>
                  </div>
                )}

                {settings.canvasTab === 'custom' && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between py-1">
                      <label htmlFor="custom-bg-color" className="text-xs font-medium">
                        Canvas color
                      </label>
                      <input
                        id="custom-bg-color"
                        type="color"
                        value={settings.customBgColor}
                        onChange={(e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value, enabled: true })}
                        className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </div>
                    {renderSlider(
                      'Grid opacity',
                      Math.round(settings.customGridOpacity * 100),
                      25,
                      100,
                      5,
                      `${Math.round(settings.customGridOpacity * 100)}%`,
                      (val) => onUpdate({ customGridOpacity: val / 100 })
                    )}
                  </div>
                )}

                <div className={`mt-3 flex items-center justify-between border-t pt-2.5 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className={`text-[11.5px] ${mutedText}`}>Canvas settings</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        canvasTab: 'tints',
                        tintId: 'default',
                        tintRichness: 100,
                        photoDataUrl: '',
                        photoBlur: 0,
                        photoBrightness: 100,
                        photoOverlayOpacity: 0.25,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${btnOutlineCls}`}
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* Cards & Fonts Accordion */}
            {renderAccordion(
              'cards',
              'Cards & fonts',
              activeCorner.charAt(0).toUpperCase() + activeCorner.slice(1),
              <>
                <span className={`block text-[11.5px] font-medium mt-1 mb-1.5 ${mutedText}`}>
                  Event corners
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {CORNER_PRESETS.map((cp) => {
                    const active = activeCorner === cp.id;
                    return (
                      <button
                        key={cp.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onUpdate({ cardCornerPreset: cp.id, cornerRadius: cp.radius })}
                        className={`rounded-lg border py-2 text-xs font-semibold transition-all ${btnOutlineCls}`}
                        style={
                          active
                            ? { borderColor: accent, backgroundColor: rgba(accent, 0.12), color: accent }
                            : undefined
                        }
                      >
                        {cp.label}
                      </button>
                    );
                  })}
                </div>

                <span className={`block text-[11.5px] font-medium mt-3 mb-1.5 ${mutedText}`}>
                  Card surface
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    ['solid', 'Solid', { frostedGlass: false, accentBar: false, crispRim: false, softShadow: false, outlined: false, cardOpacity: 0.96 }],
                    ['accent', 'Accent bar', { accentBar: true, frostedGlass: false, crispRim: false, cardOpacity: 0.96 }],
                    ['rim', 'Crisp rim', { crispRim: true, frostedGlass: false, accentBar: false, cardOpacity: 0.96 }],
                    ['glass', 'Frosted glass', { frostedGlass: true, crispRim: false, accentBar: false, cardOpacity: 0.88 }],
                  ] as Array<[string, string, Partial<ChronaSettings>]>).map(([id, label, patch]) => {
                    const active = activeSurface === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onUpdate(patch)}
                        className={`rounded-lg border py-2 text-xs font-semibold transition-all ${btnOutlineCls}`}
                        style={
                          active
                            ? { borderColor: accent, backgroundColor: rgba(accent, 0.12), color: accent }
                            : undefined
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <span className={`block text-[11.5px] font-medium mt-3 mb-1.5 ${mutedText}`}>
                  Calendar font
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {FONTS.map((f) => {
                    const active = settings.fontFamily === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onUpdate({ fontFamily: f.id })}
                        className={`flex flex-col items-center rounded-lg border py-1.5 px-0.5 transition-all ${btnOutlineCls}`}
                        style={
                          active
                            ? { borderColor: accent, backgroundColor: rgba(accent, 0.12) }
                            : undefined
                        }
                      >
                        <span className="text-sm font-bold leading-tight" style={{ fontFamily: f.stack }}>
                          Aa
                        </span>
                        <span className={`mt-0.5 text-[10px] font-medium whitespace-nowrap ${active ? '' : mutedText}`} style={active ? { color: accent } : undefined}>
                          {f.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {renderSlider('Corner radius', settings.cornerRadius, 0, 20, 1, `${settings.cornerRadius}px`, (val) => onUpdate({ cornerRadius: val, cardCornerPreset: getCornerPresetFromRadius(val) }))}
                {renderSlider('Card opacity', Math.round(settings.cardOpacity * 100), 45, 100, 1, `${Math.round(settings.cardOpacity * 100)}%`, (val) => onUpdate({ cardOpacity: val / 100 }))}
                {renderSlider('Event title size', settings.eventTitleSize, 10, 16, 0.5, `${settings.eventTitleSize}px`, (val) => onUpdate({ eventTitleSize: val }))}
                <div className="pt-1">
                  {renderToggle('Soft shadow', settings.softShadow, (val) => onUpdate({ softShadow: val }))}
                  {renderToggle('Outlined style', settings.outlined, (val) => onUpdate({ outlined: val }))}
                </div>

                <div className={`mt-2 flex items-center justify-between border-t pt-2.5 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className={`text-[11.5px] ${mutedText}`}>Cards & fonts</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        cardCornerPreset: 'soft',
                        cornerRadius: 8,
                        cardOpacity: 0.92,
                        frostedGlass: true,
                        accentBar: true,
                        crispRim: true,
                        softShadow: false,
                        outlined: false,
                        fontFamily: 'default',
                        eventTitleSize: 12,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${btnOutlineCls}`}
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* Theme & Accents Accordion */}
            {renderAccordion(
              'theme',
              'Theme & accents',
              settings.appearanceMode.charAt(0).toUpperCase() + settings.appearanceMode.slice(1),
              <>
                <p className={`mt-1 text-[11.5px] ${mutedText}`}>
                  Applies cleanly to both Calendar and Studio.
                </p>
                <div className={`my-2.5 grid grid-cols-3 gap-1 rounded-lg p-1 ${tabWrapCls}`} role="group" aria-label="Appearance mode">
                  {(['light', 'dark', 'system'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={settings.appearanceMode === mode}
                      onClick={() => onUpdate({ appearanceMode: mode, enabled: true })}
                      className={`rounded-md py-1.5 text-xs font-semibold capitalize transition-all ${
                        settings.appearanceMode === mode ? tabActiveCls : tabInactiveCls
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 py-1">
                  {ACCENT_SWATCHES.map((hex) => {
                    const active = settings.accentColor.toUpperCase() === hex.toUpperCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Set accent color ${hex}`}
                        aria-pressed={active}
                        onClick={() => onUpdate({ accentColor: hex })}
                        className="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
                        style={{
                          backgroundColor: hex,
                          borderColor: isDark ? '#0F172A' : '#FFFFFF',
                          boxShadow: active ? `0 0 0 2px ${isDark ? '#F1F5F9' : '#0F172A'}` : `0 0 0 1px ${isDark ? '#475569' : '#CBD5E1'}`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <label htmlFor="accent-picker" className="text-xs font-medium">
                    Custom accent
                  </label>
                  <input
                    id="accent-picker"
                    type="color"
                    value={settings.accentColor}
                    onChange={(e) => onUpdate({ accentColor: e.target.value })}
                    className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                </div>
              </>
            )}

            {/* Share Look Accordion */}
            {renderAccordion('share', 'Share look', 'Code', (
              <div className="space-y-2 pt-1">
                <textarea
                  readOnly
                  rows={3}
                  value={lookCode}
                  aria-label="Exported Chrona Look Code"
                  className={`w-full rounded-lg border p-2 font-mono text-[10.5px] leading-snug focus:outline-none ${
                    isDark ? 'border-slate-700 bg-slate-800 text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Look Code'}</span>
                </button>
                <textarea
                  rows={2}
                  value={importDraft}
                  onChange={(e) => {
                    setImportDraft(e.target.value);
                    if (shareStatus) setShareStatus(null);
                  }}
                  placeholder="Paste CHRONA1:... code here"
                  aria-label="Import Chrona Look Code"
                  className={`w-full rounded-lg border p-2 font-mono text-[10.5px] leading-snug focus:outline-none ${
                    isDark ? 'border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500' : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleApplyCode}
                  className={`w-full rounded-lg border py-1.5 text-xs font-semibold transition-colors ${btnOutlineCls}`}
                >
                  Apply Look Code
                </button>
                {shareStatus && (
                  <p
                    role="status"
                    className={`text-[11.5px] font-medium ${
                      shareStatus.isError ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {shareStatus.text}
                  </p>
                )}
              </div>
            ))}
          </>
        ) : (
          <>
            {/* Hour Spacing */}
            {renderAccordion('hours', 'Hour spacing', `${settings.weekHourHeight}px`, (
              <>
                <div className={`my-2 grid grid-cols-3 gap-1 rounded-lg p-1 ${tabWrapCls}`}>
                  {([
                    ['Compact', 42],
                    ['Normal', 56],
                    ['Tall', 78],
                  ] as const).map(([label, px]) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={settings.weekHourHeight === px}
                      onClick={() => onUpdate({ weekHourHeight: px })}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-all ${
                        settings.weekHourHeight === px ? tabActiveCls : tabInactiveCls
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {renderSlider('Hour height', settings.weekHourHeight, 36, 120, 2, `${settings.weekHourHeight}px`, (val) => onUpdate({ weekHourHeight: val }))}
                <div className="pt-1">
                  {renderToggle('Alt + wheel zoom', settings.mouseWheelZoom, (val) => onUpdate({ mouseWheelZoom: val }))}
                </div>
              </>
            ))}

            {/* Weekends & Time Line */}
            {renderAccordion('grid', 'Weekends & time line', settings.showWeekends ? 'Visible' : 'Hidden', (
              <>
                {renderToggle('Show weekends', settings.showWeekends, (val) => onUpdate({ showWeekends: val }))}
                {renderSlider('Weekend tint', Math.round(settings.weekendTintOpacity * 100), 0, 25, 1, `${Math.round(settings.weekendTintOpacity * 100)}%`, (val) => onUpdate({ weekendTintOpacity: val / 100 }))}
                {renderSlider('Grid lines', Math.round(settings.gridLineOpacity * 100), 20, 100, 5, `${Math.round(settings.gridLineOpacity * 100)}%`, (val) => onUpdate({ gridLineOpacity: val / 100 }))}
                {renderToggle('Dim past events', settings.pastEventDimming, (val) => onUpdate({ pastEventDimming: val }))}
                {settings.pastEventDimming &&
                  renderSlider('Past event opacity', Math.round(settings.pastEventOpacity * 100), 25, 90, 1, `${Math.round(settings.pastEventOpacity * 100)}%`, (val) => onUpdate({ pastEventOpacity: val / 100 }))}
                <div className="mt-2 flex items-center justify-between py-1">
                  <label htmlFor="time-line-color" className="text-xs font-medium">
                    Current-time line color
                  </label>
                  <input
                    id="time-line-color"
                    type="color"
                    value={settings.currentTimeColor}
                    onChange={(e) => onUpdate({ currentTimeColor: e.target.value })}
                    className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                </div>
                {renderSlider('Line thickness', settings.currentTimeThickness, 1, 5, 1, `${settings.currentTimeThickness}px`, (val) => onUpdate({ currentTimeThickness: val }))}
                {renderToggle('Time-line glow', settings.currentTimeGlow, (val) => onUpdate({ currentTimeGlow: val }))}
              </>
            ))}

            {/* Focus & Navigation */}
            {renderAccordion('focus', 'Focus & navigation', settings.cleanView ? 'Clean' : 'Full', (
              <>
                {renderToggle('Enable Chrona styling', settings.enabled, (val) => onUpdate({ enabled: val }))}
                {renderToggle('Clean View (Alt+Z)', settings.cleanView, (val) => onUpdate({ cleanView: val }))}
                <button
                  type="button"
                  onClick={onJumpToday}
                  className="mt-2 w-full rounded-lg py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  Jump to Today (Alt+N)
                </button>
                <p className={`mt-2.5 text-[11px] leading-relaxed ${mutedText}`}>
                  Local-first privacy: Chrona never reads or sends your calendar event data.
                </p>
              </>
            ))}
          </>
        )}
      </div>

      {/* Footer */}
      <div
        className={`flex shrink-0 items-center justify-between border-t px-4 py-2.5 text-xs ${
          isDark ? 'border-slate-800 bg-slate-900/90 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'
        }`}
      >
        <span>
          Toggle:{' '}
          <kbd
            className={`rounded border px-1.5 py-0.5 font-mono text-[11px] ${
              isDark ? 'border-slate-700 bg-slate-800 text-slate-200' : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            Alt+S
          </kbd>
        </span>
        <button
          type="button"
          onClick={onResetAll}
          className="font-semibold hover:underline"
          style={{ color: accent }}
        >
          Reset all
        </button>
      </div>
    </aside>
  );
};
