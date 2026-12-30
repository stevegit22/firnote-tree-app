import React, { useState } from 'react';
import { ArrowLeft, Shuffle, Trash2 } from 'lucide-react';
import {
  FIELD_LIMITS,
  formatOrnamentToken,
  GARLAND_OPTIONS,
  getNextChristmasISO,
  getNextNewYearISO,
  LIGHTS_OPTIONS,
  ORNAMENT_COLORS,
  ORNAMENT_KINDS,
  ORNAMENT_PRESETS,
  OrnamentColor,
  OrnamentKind,
  parseOrnamentToken,
  SCENE_OPTIONS,
  SKIRT_OPTIONS,
  TOPPER_OPTIONS,
  TREE_COLOR_PALETTES,
  TREE_STYLE_OPTIONS,
  TreeColorId,
  TreeDraft,
} from '../types/tree';
import { ChristmasTreeCanvas } from './ChristmasTreeCanvas';
import { SnowOverlay } from './SnowOverlay';

interface TreeBuilderViewProps {
  initialDraft: TreeDraft;
  isEditing: boolean;
  saving: boolean;
  onCancel: () => void;
  onSave: (draft: TreeDraft) => Promise<void>;
}

type BuilderTab = 'details' | 'tree' | 'lights' | 'ornaments';

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const TreeBuilderView: React.FC<TreeBuilderViewProps> = ({
  initialDraft,
  isEditing,
  saving,
  onCancel,
  onSave,
}) => {
  const [draft, setDraft] = useState<TreeDraft>(initialDraft);
  const [tab, setTab] = useState<BuilderTab>('tree');
  const [selectedKind, setSelectedKind] = useState<OrnamentKind>('bauble');
  const [selectedColor, setSelectedColor] = useState<OrnamentColor>('crimson');
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const scene = SCENE_OPTIONS.find((s) => s.id === draft.scene) || SCENE_OPTIONS[0];

  const handleSlotClick = (slotId: string) => {
    setActiveSlot(slotId);
    const existingIdx = draft.ornaments.findIndex((tok) => {
      const parsed = parseOrnamentToken(tok);
      return parsed?.slotId === slotId;
    });

    if (existingIdx >= 0) {
      const existing = parseOrnamentToken(draft.ornaments[existingIdx]);
      // Clicking the same kind+color removes the ornament; otherwise swaps it
      if (existing && existing.kind === selectedKind && existing.color === selectedColor) {
        const next = draft.ornaments.filter((_, idx) => idx !== existingIdx);
        setDraft((prev) => ({ ...prev, ornaments: next }));
      } else {
        const next = [...draft.ornaments];
        next[existingIdx] = formatOrnamentToken(slotId, selectedKind, selectedColor);
        setDraft((prev) => ({ ...prev, ornaments: next }));
      }
    } else if (draft.ornaments.length < FIELD_LIMITS.ORNAMENTS_MAX) {
      setDraft((prev) => ({
        ...prev,
        ornaments: [...prev.ornaments, formatOrnamentToken(slotId, selectedKind, selectedColor)],
      }));
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!draft.title.trim()) {
      setTab('details');
      setFormError('Give your tree a title before publishing.');
      return;
    }
    if (!draft.ownerName.trim()) {
      setTab('details');
      setFormError('Add your display name so friends know whose tree this is.');
      return;
    }
    try {
      await onSave(draft);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save tree right now.');
    }
  };

  const handleSurpriseMe = () => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const colorKeys = Object.keys(TREE_COLOR_PALETTES) as TreeColorId[];
    const preset = pick(ORNAMENT_PRESETS);
    setDraft((prev) => ({
      ...prev,
      scene: pick(SCENE_OPTIONS).id,
      treeColor: pick(colorKeys),
      treeStyle: pick(TREE_STYLE_OPTIONS).id,
      lights: pick(LIGHTS_OPTIONS.filter((l) => l.id !== 'off')).id,
      garland: pick(GARLAND_OPTIONS).id,
      topper: pick(TOPPER_OPTIONS).id,
      skirt: pick(SKIRT_OPTIONS).id,
      ornaments: [...preset.tokens],
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 lg:py-8">
      {/* Compact sub-header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-white/15 text-[#FAF6EE] hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF6EE] leading-tight truncate">
              {isEditing ? 'Edit Your Tree' : 'Design Your Tree'}
            </h1>
            <p className="text-xs text-[#C6BCAE]">
              {tab === 'ornaments'
                ? 'Tap any glowing circle on the branches to hang or swap ornaments'
                : 'Customize the scene, lights, ornaments, and unlock date'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-white/15 bg-[#11231D] text-[#FAF6EE] hover:border-[#D4A857]/60 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D4A857]" />
            <span>Surprise Me</span>
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="flex-[1.5] sm:flex-initial inline-flex items-center justify-center px-4 sm:px-6 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-xs sm:text-sm hover:bg-[#E1BA6F] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {saving ? 'Generating Code...' : isEditing ? 'Save Changes' : 'Publish & Get Code'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Live Stage Preview */}
        <div className="lg:col-span-7">
          <div
            className="relative w-full aspect-[4/4.2] max-h-[50dvh] sm:max-h-none sm:aspect-[16/13] rounded-2xl overflow-hidden border border-[#D4A857]/25 flex flex-col items-center justify-end"
            style={{ background: scene.fallbackBg }}
          >
            <img
              src={scene.imageUrl}
              alt={scene.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              className={`absolute inset-0 ${
                scene.isLightRoom
                  ? 'bg-gradient-to-t from-black/45 via-transparent to-black/15'
                  : 'bg-gradient-to-t from-black/55 via-transparent to-black/25'
              }`}
            />
            <SnowOverlay enabled={draft.snowEnabled} />

            {/* Live title overlay */}
            <div className="absolute top-4 left-5 right-5 z-10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display text-lg sm:text-xl font-semibold text-[#FAF6EE] drop-shadow truncate">
                  {draft.title || 'My Winter Fir'}
                </p>
                <p className="text-xs text-[#EAE2D3]/90 drop-shadow">
                  By {draft.ownerName || 'Friend'} · {scene.name}
                </p>
              </div>
              <span className="text-xs text-[#FAF6EE]/90 tabular-nums drop-shadow shrink-0">
                {draft.ornaments.length} ornaments
              </span>
            </div>

            <div className="relative z-10 w-full max-w-[290px] min-[390px]:max-w-[330px] sm:max-w-[420px] px-4 pb-2 sm:pb-5 flex items-end justify-center">
              <ChristmasTreeCanvas
                treeColor={draft.treeColor}
                treeStyle={draft.treeStyle}
                lights={draft.lights}
                garland={draft.garland}
                topper={draft.topper}
                skirt={draft.skirt}
                ornaments={draft.ornaments}
                editableSlots={tab === 'ornaments'}
                activeSlotId={activeSlot}
                onSlotClick={handleSlotClick}
                className="w-full h-auto max-h-[42dvh] sm:max-h-none"
              />
            </div>
          </div>
        </div>

        {/* Right Inspector Controls */}
        <aside className="lg:col-span-5 rounded-2xl bg-[#11231D] border border-white/10 overflow-hidden">
          <div className="grid grid-cols-4 gap-1 p-1.5 bg-[#0B1713] border-b border-white/10">
            {(
              [
                ['tree', 'Tree'],
                ['lights', 'Lights'],
                ['ornaments', 'Ornaments'],
                ['details', 'Details'],
              ] as [BuilderTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`py-2.5 sm:py-2 px-1 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                  tab === id
                    ? 'bg-[#D4A857] text-[#141A16]'
                    : 'text-[#C6BCAE] hover:text-[#FAF6EE]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 lg:max-h-[620px] lg:overflow-y-auto clean-scroll">
            {tab === 'tree' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Room &amp; Sky Scene
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {SCENE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, scene: opt.id }))}
                        className={`flex items-center gap-3.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          draft.scene === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A]'
                            : 'border-white/10 bg-[#0B1713]/70 hover:border-white/25'
                        }`}
                      >
                        <img
                          src={opt.imageUrl}
                          alt={opt.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-12 rounded-lg object-cover shrink-0 border border-white/10"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#FAF6EE]">{opt.name}</div>
                          <div className="text-xs text-[#C6BCAE]">{opt.subtitle}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Foliage Color
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(Object.keys(TREE_COLOR_PALETTES) as TreeColorId[]).map((colorId) => {
                      const p = TREE_COLOR_PALETTES[colorId];
                      return (
                        <button
                          key={colorId}
                          type="button"
                          onClick={() => setDraft((prev) => ({ ...prev, treeColor: colorId }))}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            draft.treeColor === colorId
                              ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                              : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full shrink-0 border border-white/25"
                            style={{ backgroundColor: p.swatch }}
                          />
                          <span className="truncate">{p.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Tree Silhouette
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {TREE_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, treeStyle: opt.id }))}
                        className={`py-2.5 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          draft.treeStyle === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Base &amp; Tree Skirt
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SKIRT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, skirt: opt.id }))}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          draft.skirt === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'lights' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Fairy Lights
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {LIGHTS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, lights: opt.id }))}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          draft.lights === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        <span className="flex -space-x-1 shrink-0">
                          {opt.colors.length > 0 ? (
                            opt.colors.slice(0, 3).map((hex, idx) => (
                              <span
                                key={idx}
                                className="w-3 h-3 rounded-full border border-black/30"
                                style={{ backgroundColor: hex }}
                              />
                            ))
                          ) : (
                            <span className="w-3 h-3 rounded-full border border-white/25 bg-transparent" />
                          )}
                        </span>
                        <span className="truncate">{opt.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Garland Ribbon
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {GARLAND_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, garland: opt.id }))}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          draft.garland === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25"
                          style={{ backgroundColor: opt.color === 'transparent' ? 'transparent' : opt.color }}
                        />
                        <span>{opt.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2.5">
                    Tree Topper
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TOPPER_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, topper: opt.id }))}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          draft.topper === opt.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B1713] border border-white/10 cursor-pointer">
                  <div>
                    <span className="text-sm font-medium text-[#FAF6EE]">Falling Snow</span>
                    <p className="text-xs text-[#C6BCAE]">Gentle winter drift behind your tree</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.snowEnabled}
                    onChange={(e) => setDraft((prev) => ({ ...prev, snowEnabled: e.target.checked }))}
                    className="w-4 h-4 accent-[#D4A857] cursor-pointer"
                  />
                </label>
              </>
            )}

            {tab === 'ornaments' && (
              <>
                <div className="rounded-lg bg-[#0B1713] border border-[#D4A857]/25 px-4 py-3 text-xs text-[#D8D0C2] leading-relaxed">
                  Pick an ornament and color below, then tap any branch circle on your tree to hang
                  or replace it. Tap a matching ornament again to remove it.
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Ornament Shape
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ORNAMENT_KINDS.map((kind) => (
                      <button
                        key={kind.id}
                        type="button"
                        onClick={() => setSelectedKind(kind.id)}
                        className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          selectedKind === kind.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        {kind.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Ornament Finish
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ORNAMENT_COLORS.map((color) => (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColor(color.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          selectedColor === color.id
                            ? 'border-[#D4A857] bg-[#1A332A] text-[#FAF6EE]'
                            : 'border-white/10 bg-[#0B1713]/60 text-[#C6BCAE] hover:text-[#FAF6EE]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/25"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    Curated Sets
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {ORNAMENT_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, ornaments: [...preset.tokens] }))
                        }
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-white/10 bg-[#0B1713]/60 hover:border-[#D4A857]/60 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
                      >
                        <span>{preset.name}</span>
                        <span className="text-[#C6BCAE] tabular-nums">
                          {preset.tokens.length} pieces
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, ornaments: [] }))}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-white/10 text-xs font-medium text-[#C6BCAE] hover:text-[#FAF6EE] hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Ornaments</span>
                </button>
              </>
            )}

            {tab === 'details' && (
              <>
                <div>
                  <label htmlFor="tree-title" className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
                    Tree Title
                  </label>
                  <input
                    id="tree-title"
                    type="text"
                    maxLength={FIELD_LIMITS.TITLE_MAX}
                    value={draft.title}
                    onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Maya's Winter Fir"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-sm text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
                  />
                </div>

                <div>
                  <label htmlFor="tree-owner" className="block text-xs font-medium text-[#D8D0C2] mb-1.5">
                    Your Display Name
                  </label>
                  <input
                    id="tree-owner"
                    type="text"
                    maxLength={FIELD_LIMITS.OWNER_NAME_MAX}
                    value={draft.ownerName}
                    onChange={(e) => setDraft((prev) => ({ ...prev, ownerName: e.target.value }))}
                    placeholder="e.g. Maya"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-sm text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="tree-greeting" className="text-xs font-medium text-[#D8D0C2]">
                      Welcome Note
                    </label>
                    <span className="text-xs text-[#A89F90] tabular-nums">
                      {draft.greeting.length}/{FIELD_LIMITS.GREETING_MAX}
                    </span>
                  </div>
                  <textarea
                    id="tree-greeting"
                    rows={3}
                    maxLength={FIELD_LIMITS.GREETING_MAX}
                    value={draft.greeting}
                    onChange={(e) => setDraft((prev) => ({ ...prev, greeting: e.target.value }))}
                    placeholder="Invite friends to leave a memory or wish..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-sm text-[#FAF6EE] placeholder:text-[#8E867A] focus:outline-none focus:border-[#D4A857]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D8D0C2] mb-2">
                    When Gifts Unlock
                  </label>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          unlockAt: getNextChristmasISO(),
                          isUnlocked: false,
                        }))
                      }
                      className="py-2 px-2 rounded-lg border border-white/10 bg-[#0B1713]/70 hover:border-[#D4A857] text-xs text-[#FAF6EE] cursor-pointer"
                    >
                      Christmas
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          unlockAt: getNextNewYearISO(),
                          isUnlocked: false,
                        }))
                      }
                      className="py-2 px-2 rounded-lg border border-white/10 bg-[#0B1713]/70 hover:border-[#D4A857] text-xs text-[#FAF6EE] cursor-pointer"
                    >
                      New Year
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          unlockAt: new Date().toISOString(),
                          isUnlocked: true,
                        }))
                      }
                      className="py-2 px-2 rounded-lg border border-white/10 bg-[#0B1713]/70 hover:border-[#D4A857] text-xs text-[#FAF6EE] cursor-pointer"
                    >
                      Open Anytime
                    </button>
                  </div>
                  <input
                    type="datetime-local"
                    aria-label="Custom unlock date and time"
                    value={toLocalDateTimeInput(draft.unlockAt)}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      const parsed = new Date(val);
                      if (!Number.isNaN(parsed.getTime())) {
                        setDraft((prev) => ({
                          ...prev,
                          unlockAt: parsed.toISOString(),
                          isUnlocked: parsed.getTime() <= Date.now(),
                        }));
                      }
                    }}
                    className="block w-full min-w-0 appearance-none px-3.5 py-2.5 rounded-lg bg-[#0B1713] border border-white/15 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4A857]"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B1713] border border-white/10 cursor-pointer">
                  <div>
                    <span className="text-sm font-medium text-[#FAF6EE]">Allow Secret Senders</span>
                    <p className="text-xs text-[#C6BCAE]">Let friends leave gifts anonymously</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.allowAnonymous}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, allowAnonymous: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#D4A857] cursor-pointer"
                  />
                </label>
              </>
            )}

            {formError && (
              <p className="text-xs text-[#F2A3A1] bg-[#B93836]/20 border border-[#B93836]/40 rounded-lg px-3.5 py-2.5">
                {formError}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
