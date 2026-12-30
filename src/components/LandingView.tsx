import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  HERO_GIFTS_IMAGE,
  ORNAMENT_PRESETS,
  SCENE_OPTIONS,
} from '../types/tree';
import { ChristmasTreeCanvas } from './ChristmasTreeCanvas';
import { GiftBoxSvg } from './GiftBoxSvg';
import { SnowOverlay } from './SnowOverlay';

interface LandingViewProps {
  onCreateTree: () => void;
  onOpenWithCode: () => void;
  onOpenMyTrees: () => void;
  savedCount: number;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onCreateTree,
  onOpenWithCode,
  onOpenMyTrees,
  savedCount,
}) => {
  const midnightScene = SCENE_OPTIONS[0];

  return (
    <div className="w-full">
      {/* Hero Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#D4A857] tracking-wide mb-3 sm:mb-4">
              No Sign-Up · Share One Clickable Link
            </p>
            <h1
              className="font-display font-semibold text-[#FAF6EE] leading-[1.08] tracking-tight"
              style={{ fontSize: 'clamp(2.15rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
            >
              Plant a tree for the people you love.
            </h1>
            <p className="mt-4 sm:mt-5 text-[15px] sm:text-base leading-relaxed text-[#CFC6B6] max-w-[48ch]">
              Customize a winter fir with fairy lights and ornaments, send one clickable link to
              friends, and keep your private letters locked behind your generated secret code.
            </p>

            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onCreateTree}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Make my tree</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenWithCode}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center px-5 py-3 rounded-lg border border-white/15 text-[#FAF6EE] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open with Code
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2 text-xs text-[#A89F90]">
              <span>No account or password needed</span>
              <span aria-hidden="true">·</span>
              <span>Private letters protected by your secret code</span>
              {savedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onOpenMyTrees}
                    className="text-[#D4A857] hover:underline cursor-pointer tabular-nums"
                  >
                    My Trees ({savedCount})
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Visual Showcase */}
          <div className="lg:col-span-6 flex">
            <div
              className="relative w-full min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] rounded-2xl overflow-hidden border border-[#D4A857]/25 flex flex-col items-center justify-end"
              style={{ background: midnightScene.fallbackBg }}
            >
              <img
                src={midnightScene.imageUrl}
                alt="Starlit snowy forest backdrop behind a virtual Christmas tree"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08120F]/90 via-transparent to-[#08120F]/30" />
              <SnowOverlay enabled={true} />

              <div className="relative z-10 w-full flex flex-col items-center justify-end px-3 sm:px-4 pb-5 sm:pb-6 pt-6 sm:pt-8">
                <ChristmasTreeCanvas
                  treeColor="spruce"
                  treeStyle="classic"
                  lights="amber"
                  garland="gold"
                  topper="star"
                  skirt="basket"
                  ornaments={ORNAMENT_PRESETS[0].tokens}
                  className="w-[235px] min-[390px]:w-[265px] sm:w-[320px] h-auto -mb-8 sm:-mb-10"
                />

                <div className="relative z-20 flex items-end justify-center gap-1.5 min-[390px]:gap-2 sm:gap-3 pt-3 sm:pt-4">
                  <GiftBoxSvg boxStyle="crimson" ribbonStyle="brass" pattern="plaid" tagShape="star" className="w-14 h-14 min-[390px]:w-16 min-[390px]:h-16 sm:w-20 sm:h-20" />
                  <GiftBoxSvg boxStyle="emerald" ribbonStyle="ivory" pattern="botanical" tagShape="pine" className="w-16 h-16 min-[390px]:w-[74px] min-[390px]:h-[74px] sm:w-[88px] sm:h-[88px]" />
                  <GiftBoxSvg boxStyle="linen" ribbonStyle="ruby" pattern="polka" tagShape="snowflake" className="w-14 h-14 min-[390px]:w-16 min-[390px]:h-16 sm:w-20 sm:h-20" />
                  <GiftBoxSvg boxStyle="navy" ribbonStyle="silver" pattern="striped" tagShape="bell" className="w-[52px] h-[52px] min-[390px]:w-[62px] min-[390px]:h-[62px] sm:w-[76px] sm:h-[76px]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-white/10 bg-[#0E1E18]/65 py-12 sm:py-16 lg:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-10 sm:mb-12">
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#FAF6EE] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              No accounts, just a clickable link and your private code
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#D4A857]/35 pt-5 sm:pt-6">
              <h3 className="font-display text-xl font-semibold text-[#FAF6EE] mb-2">
                01. Dress your tree
              </h3>
              <p className="text-sm leading-relaxed text-[#C6BCAE]">
                Choose your snowy scene, evergreen tone, fairy lights, garland, and place ornaments
                across the branches.
              </p>
            </div>
            <div className="border-t border-[#D4A857]/35 pt-5 sm:pt-6">
              <h3 className="font-display text-xl font-semibold text-[#FAF6EE] mb-2">
                02. Share your clickable link
              </h3>
              <p className="text-sm leading-relaxed text-[#C6BCAE]">
                Send your link in any chat—friends just tap it to open your tree immediately and
                leave a wrapped gift.
              </p>
            </div>
            <div className="border-t border-[#D4A857]/35 pt-5 sm:pt-6">
              <h3 className="font-display text-xl font-semibold text-[#FAF6EE] mb-2">
                03. Unlock with your code
              </h3>
              <p className="text-sm leading-relaxed text-[#C6BCAE]">
                Every letter stays privately encrypted and only opens when you enter your
                generated secret owner code.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Keepsake Gifts Editorial Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-stretch">
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[240px] sm:min-h-[300px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-white/10 bg-[#1A2A24]">
              <img
                src={HERO_GIFTS_IMAGE}
                alt="Wrapped holiday gift boxes in forest green, crimson, and linen paper with satin ribbons"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <h2
              className="font-display text-3xl font-semibold text-[#FAF6EE] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Easy to open for friends, private with your code
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C6BCAE]">
              Anyone you share the link with taps straight into your snowy tree to wrap a box. Only
              you—with your private owner code—can unlock and read every letter tucked underneath.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onCreateTree}
                className="px-5 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
              >
                Make my tree
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
